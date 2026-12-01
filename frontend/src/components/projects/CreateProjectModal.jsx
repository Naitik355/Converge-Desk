import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Textarea } from '../common/Textarea';
import { Button } from '../common/Button';
import { createProject } from '../../api/projects';
import { useToast } from '../../context/ToastContext';

export const CreateProjectModal = ({
  isOpen,
  onClose,
  onCreated,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { success, error: toastError } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a classroom name');
      return;
    }
    setError('');
    setIsLoading(true);

    try {
      const created = await createProject({
        name: name.trim(),
        description: description.trim(),
      });
      success('Classroom ready', `${created.name} is ready for your team.`);
      setName('');
      setDescription('');
      onClose();
      onCreated(created);
    } catch (err) {
      const msg = err?.message || 'Failed to create project';
      setError(msg);
      toastError('Creation Failed', msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create a classroom"
      description="Give your teaching team a shared space for plans, resources and day-to-day tasks."
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} isLoading={isLoading}>
            Create classroom
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Classroom name"
          placeholder="e.g. Grade 5 science team"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={error}
          autoFocus
          required
        />
        <Textarea
          label="A little context (optional)"
          placeholder="What is this teaching team working on?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
      </form>
    </Modal>
  );
};
