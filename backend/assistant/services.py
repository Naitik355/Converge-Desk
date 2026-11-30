"""Converge AI: chunking, embeddings, retrieval and grounded answers.

Phase 1 of the RAG plan: only project documents are indexed. All retrieval is
scoped to a single project, and the caller is responsible for having verified
that the user is a member of that project.

Gemini is called through its REST API with ``requests`` so the backend needs no
extra SDK dependency.
"""

import hashlib
import json
import logging
import math
import re

import requests
from django.conf import settings

from .models import DocumentChunk

logger = logging.getLogger(__name__)

GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta"

DEFAULT_CHAT_MODEL = "gemini-3.5-flash-lite"
DEFAULT_EMBEDDING_MODEL = "gemini-embedding-001"

CHUNK_SIZE = 1200
CHUNK_OVERLAP = 200
EMBED_BATCH_SIZE = 16
MIN_SCORE = 0.15

OVERVIEW_PATTERN = re.compile(
    r"\b(summar(?:y|ise|ize)|overview|key points|high[- ]level|tl;?dr|outline|"
    r"what(?:'s| is) (?:this|the) project about|what is in (?:this|the) project)\b",
    re.IGNORECASE,
)


class AIConfigurationError(RuntimeError):
    """Gemini is not configured on this deployment."""


class AIServiceError(RuntimeError):
    """Gemini returned an error or an unusable response."""


def _api_key():
    key = getattr(settings, "GEMINI_API_KEY", "") or ""
    if not key:
        raise AIConfigurationError(
            "GEMINI_API_KEY is not configured on the server."
        )
    return key


def _chat_model():
    return getattr(settings, "GEMINI_MODEL", DEFAULT_CHAT_MODEL) or DEFAULT_CHAT_MODEL


def _embedding_model():
    model = getattr(settings, "GEMINI_EMBEDDING_MODEL", DEFAULT_EMBEDDING_MODEL)
    return model or DEFAULT_EMBEDDING_MODEL


def configured():
    return bool(getattr(settings, "GEMINI_API_KEY", ""))


# --------------------------------------------------------------------------- #
# Text handling
# --------------------------------------------------------------------------- #

def content_hash(text):
    return hashlib.sha256((text or "").encode("utf-8")).hexdigest()


def chunk_text(text, size=CHUNK_SIZE, overlap=CHUNK_OVERLAP):
    """Split text into overlapping chunks on paragraph/sentence boundaries."""

    text = (text or "").strip()
    if not text:
        return []

    paragraphs = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
    blocks = []

    for paragraph in paragraphs:
        if len(paragraph) <= size:
            blocks.append(paragraph)
            continue

        # Very long paragraph: split on sentence endings, then hard-wrap.
        sentences = re.split(r"(?<=[.!?])\s+", paragraph)
        current = ""
        for sentence in sentences:
            if len(sentence) > size:
                if current:
                    blocks.append(current)
                    current = ""
                for start in range(0, len(sentence), size):
                    blocks.append(sentence[start:start + size])
                continue

            if len(current) + len(sentence) + 1 > size:
                blocks.append(current)
                current = sentence
            else:
                current = f"{current} {sentence}".strip()

        if current:
            blocks.append(current)

    chunks = []
    current = ""

    for block in blocks:
        if not current:
            current = block
        elif len(current) + len(block) + 2 <= size:
            current = f"{current}\n\n{block}"
        else:
            chunks.append(current)
            # Carry a tail of the previous chunk so sentences are not cut off.
            tail = current[-overlap:] if overlap else ""
            current = f"{tail}\n\n{block}".strip() if tail else block

    if current:
        chunks.append(current)

    return chunks


# --------------------------------------------------------------------------- #
# Gemini calls
# --------------------------------------------------------------------------- #

def _post(path, payload, timeout=60):
    url = f"{GEMINI_API_BASE}/{path}"
    try:
        response = requests.post(
            url,
            params={"key": _api_key()},
            json=payload,
            timeout=timeout,
        )
    except requests.RequestException as exc:
        raise AIServiceError(f"Could not reach Gemini: {exc}") from exc

    if response.status_code >= 400:
        message = ""
        try:
            message = response.json().get("error", {}).get("message", "")
        except ValueError:
            message = response.text[:300]

        raise AIServiceError(
            f"Gemini request failed ({response.status_code}): {message}"
        )

    try:
        return response.json()
    except ValueError as exc:
        raise AIServiceError("Gemini returned a non-JSON response.") from exc


def embed_documents(texts):
    """Embed document chunks for retrieval."""

    if not texts:
        return []

    model = _embedding_model()
    vectors = []

    # ``batchEmbedContents`` is not exposed by every Gemini model/key, so embed
    # one chunk at a time with the always-available ``embedContent`` method.
    for start in range(0, len(texts), EMBED_BATCH_SIZE):
        for text in texts[start:start + EMBED_BATCH_SIZE]:
            data = _post(
                f"models/{model}:embedContent",
                {
                    "model": f"models/{model}",
                    "content": {"parts": [{"text": text}]},
                    "taskType": "RETRIEVAL_DOCUMENT",
                },
            )

            values = (data.get("embedding") or {}).get("values") or []
            if not values:
                raise AIServiceError("Gemini returned an empty embedding.")

            vectors.append([float(v) for v in values])

    return vectors


def embed_query(text):
    model = _embedding_model()

    data = _post(
        f"models/{model}:embedContent",
        {
            "model": f"models/{model}",
            "content": {"parts": [{"text": text}]},
            "taskType": "RETRIEVAL_QUERY",
        },
    )

    values = (data.get("embedding") or {}).get("values") or []
    if not values:
        raise AIServiceError("Gemini returned an empty query embedding.")

    return [float(v) for v in values]


def is_overview_question(question):
    """True for questions like "summarize the documents in this project"."""

    return bool(OVERVIEW_PATTERN.search(question or ""))


def overview_passages(project, limit=12):
    """Sample chunks across every document so a summary can cover the project.

    Similarity search is the wrong tool for summarization: the question has no
    specific topic to match, so it returns arbitrary slices of whichever
    document happens to be closest. Instead take the opening chunk of each
    document plus evenly spaced samples through the rest.
    """

    indexed_documents = []
    for document in project.documents.order_by("id"):
        chunks = list(
            DocumentChunk.objects
            .filter(document=document)
            .order_by("chunk_index")
        )
        if chunks:
            indexed_documents.append((document, chunks))

    if not indexed_documents:
        return []

    per_document = max(1, min(4, limit // len(indexed_documents)))
    passages = []

    for document, chunks in indexed_documents:
        if len(chunks) <= per_document:
            selected = chunks
        elif per_document == 1:
            selected = chunks[:1]
        else:
            last = len(chunks) - 1
            indexes = sorted({
                round(position * last / (per_document - 1))
                for position in range(per_document)
            })
            selected = [chunks[index] for index in indexes]

        for chunk in selected:
            if len(passages) >= limit:
                break
            passages.append({
                "chunk_id": chunk.id,
                "document_id": chunk.document_id,
                "title": document.title,
                "content": chunk.content,
                "score": None,
            })

        if len(passages) >= limit:
            break

    return passages


def retrieve(project, question, limit=6):
    """Pick the right retrieval strategy for the question."""

    if is_overview_question(question):
        passages = overview_passages(project, limit=max(limit, 8))
        if passages:
            return passages

    return search_project(project, question, limit=limit)


def generate_answer(question, passages):
    """Ask Gemini to answer using only the retrieved passages."""

    context = "\n\n".join(
        f"[{index + 1}] Document: {passage['title']}\n{passage['content']}"
        for index, passage in enumerate(passages)
    )

    system_instruction = (
        "You are Converge AI, an assistant inside the Converge Desk project "
        "workspace. Answer only from the provided project excerpts. If the "
        "excerpts do not contain the answer, say clearly that the information "
        "is not available in this project's documents. Never invent decisions, "
        "tasks or facts. Cite the excerpts you use as [1], [2] and so on. Keep "
        "answers concise and practical. If the question asks for a summary or "
        "overview, synthesize across all provided excerpts and name the "
        "documents they came from instead of focusing on one detail."
    )

    payload = {
        "systemInstruction": {"parts": [{"text": system_instruction}]},
        "contents": [
            {
                "role": "user",
                "parts": [
                    {
                        "text": (
                            f"Project excerpts:\n\n{context}\n\n"
                            f"Question: {question}"
                        )
                    }
                ],
            }
        ],
        "generationConfig": {"temperature": 0.2},
    }

    data = _post(f"models/{_chat_model()}:generateContent", payload)

    candidates = data.get("candidates") or []
    if not candidates:
        raise AIServiceError("Gemini returned no answer.")

    parts = (candidates[0].get("content") or {}).get("parts") or []
    answer = "".join(part.get("text", "") for part in parts).strip()

    if not answer:
        raise AIServiceError("Gemini returned an empty answer.")

    return answer


# --------------------------------------------------------------------------- #
# Indexing
# --------------------------------------------------------------------------- #

def document_needs_indexing(document):
    digest = content_hash(document.content)
    existing = DocumentChunk.objects.filter(document=document)

    if not existing.exists():
        return True

    return not existing.filter(content_hash=digest).exists()


def index_document(document):
    """(Re)build the chunks and embeddings for one document.

    Returns the number of chunks stored. Empty documents simply drop out of the
    index. Errors are raised so callers can decide whether they are fatal.
    """

    digest = content_hash(document.content)
    existing = DocumentChunk.objects.filter(document=document)

    if existing.exists() and not document_needs_indexing(document):
        return existing.count()

    chunks = chunk_text(document.content)

    if not chunks:
        existing.delete()
        return 0

    vectors = embed_documents(chunks)
    model = _embedding_model()

    existing.delete()

    DocumentChunk.objects.bulk_create(
        [
            DocumentChunk(
                project_id=document.project_id,
                document=document,
                source_type=DocumentChunk.SourceType.DOCUMENT,
                chunk_index=index,
                content=text,
                content_hash=digest,
                embedding=vector,
                embedding_model=model,
            )
            for index, (text, vector) in enumerate(zip(chunks, vectors))
        ]
    )

    return len(chunks)


def ensure_project_indexed(project):
    """Index any project document that is new or was edited since indexing.

    Returns dict with ``indexed`` and ``failed`` document ids. Per-document
    failures are logged but do not stop the rest of the project.
    """

    result = {"indexed": [], "failed": []}

    for document in project.documents.all():
        try:
            if document_needs_indexing(document):
                index_document(document)
                result["indexed"].append(document.id)
        except AIConfigurationError:
            raise
        except Exception:
            logger.exception("Could not index document %s", document.id)
            result["failed"].append(document.id)

    return result


# --------------------------------------------------------------------------- #
# Retrieval
# --------------------------------------------------------------------------- #

def _cosine(a, b):
    if not a or not b or len(a) != len(b):
        return 0.0

    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(y * y for y in b))

    if not norm_a or not norm_b:
        return 0.0

    return dot / (norm_a * norm_b)


def search_project(project, question, limit=6):
    """Return the most relevant document chunks for a specific question.

    Retrieval is hard-scoped to ``project``; no other project's chunks are ever
    loaded, regardless of similarity.
    """

    query_vector = embed_query(question)

    candidates = (
        DocumentChunk.objects
        .filter(project=project)
        .select_related("document")
    )

    scored = []
    for chunk in candidates:
        score = _cosine(query_vector, chunk.embedding)
        if score >= MIN_SCORE:
            scored.append((score, chunk))

    scored.sort(key=lambda item: item[0], reverse=True)

    return [
        {
            "chunk_id": chunk.id,
            "document_id": chunk.document_id,
            "title": chunk.document.title,
            "content": chunk.content,
            "score": round(score, 4),
        }
        for score, chunk in scored[:limit]
    ]
