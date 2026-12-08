require("dotenv").config();

const { Server } = require("@hocuspocus/server");
const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || "syncspace",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "Naitik123",
});

/**
 * Every shared room is one of these. Auth, load and store all derive from the
 * entry, so a new collaborative surface only needs one row here.
 */
const ROOMS = [
  {
    kind: "document",
    pattern: /^convergedesk-document-(\d+)$/,
    resource: "documents",
    table: "projects_collaborationstate",
    column: "document_id",
  },
  {
    kind: "board",
    pattern: /^convergedesk-board-(\d+)$/,
    resource: "boards",
    table: "board_boardcollaborationstate",
    column: "board_id",
  },
  {
    kind: "code",
    pattern: /^convergedesk-code-(.+)$/,
    resource: "code",
    table: "projects_codeworkspacestate",
    column: "room",
  },
  {
    kind: "codefile",
    pattern: /^convergedesk-codefile-(\d+)$/,
    resource: "code-files",
    table: "projects_projectcodefilestate",
    column: "file_id",
  },
];

function resolveRoom(documentName) {
  for (const room of ROOMS) {
    const match = room.pattern.exec(documentName);
    if (match) {
      return { ...room, id: match[1] };
    }
  }
  return null;
}

const server = new Server({
  port: Number(process.env.PORT || 1234),

  async onAuthenticate({ token, documentName }) {
    if (!token) {
      throw new Error("Authentication required");
    }

    const room = resolveRoom(documentName);

    if (!room) {
      throw new Error("Invalid room");
    }

    const apiUrl = process.env.DJANGO_API_URL || "http://127.0.0.1:8000/api";
    const response = await fetch(
      `${apiUrl}/collaboration/${room.resource}/${room.id}/authorize/`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      const body = await response.text();
      console.error(
        `[onAuthenticate] Django rejected ${room.kind} ${room.id}:`,
        response.status,
        body
      );
      throw new Error("Access denied");
    }

    const data = await response.json().catch(() => ({}));

    return {
      [`${room.kind}Id`]: room.id,
      user: {
        id: data.user_id,
        name: data.username,
      },
    };
  },

  async onLoadDocument({ documentName, document }) {
    const room = resolveRoom(documentName);
    if (!room) throw new Error("Invalid room");

    const result = await pool.query(
      `SELECT state FROM ${room.table} WHERE ${room.column} = $1`,
      [room.id]
    );

    const Y = require("yjs");

    if (result.rows.length > 0 && result.rows[0].state) {
      Y.applyUpdate(document, new Uint8Array(result.rows[0].state));
      return;
    }

    // Imported documents only exist as plain text in Django: seed the shared
    // room once, when it is still empty, so collaborators see the content.
    if (room.kind !== "document") return;

    const docResult = await pool.query(
      `SELECT content FROM projects_projectdocuments WHERE id = $1`,
      [room.id]
    );

    if (docResult.rows.length > 0 && docResult.rows[0].content) {
      const ytext = document.getText("quill");
      if (ytext.length === 0) {
        const lines = String(docResult.rows[0].content).split(/\r?\n/);
        const ops = lines.map((line) => ({ insert: `${line}\n` }));
        ytext.applyDelta(ops);
      }
    }
  },

  async onStoreDocument({ documentName, document }) {
    const room = resolveRoom(documentName);
    if (!room) throw new Error("Invalid room");

    const Y = require("yjs");
    const state = Buffer.from(Y.encodeStateAsUpdate(document));

    await pool.query(
      `INSERT INTO ${room.table} (${room.column}, state, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (${room.column})
       DO UPDATE SET state = EXCLUDED.state, updated_at = NOW()`,
      [room.id, state]
    );
  },
});

server.listen().then(() => {
  console.log(
    `ConvergeDesk collaboration server listening on port ${process.env.PORT || 1234}`
  );
});

process.on("SIGINT", async () => {
  await server.destroy();
  await pool.end();
  process.exit(0);
});
