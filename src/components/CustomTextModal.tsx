import React, { useState } from 'react';
import { FileEdit } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface CustomTextModalProps {
  open: boolean;
  initialText: string;
  onOpenChange: (open: boolean) => void;
  onApply: (text: string) => void;
}

export const CustomTextModal: React.FC<CustomTextModalProps> = ({
  open,
  initialText,
  onOpenChange,
  onApply,
}) => {
  const [text, setText] = useState(initialText);
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  const handleSave = () => {
    if (!text.trim()) return;
    onApply(text.trim());
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileEdit className="h-5 w-5" style={{ color: 'var(--main)' }} />
            Custom Text
          </DialogTitle>
          <DialogDescription>
            Paste code snippets, study notes, or custom sentences to practice.
          </DialogDescription>
        </DialogHeader>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={7}
          placeholder="Paste or write your custom typing text..."
          className="w-full rounded-lg border bg-transparent p-3 font-mono text-sm focus:outline-none"
          style={{ borderColor: 'color-mix(in srgb, var(--sub) 30%, transparent)' }}
        />

        <div className="flex items-center justify-between text-xs text-[var(--sub)]">
          <span>{wordCount} words</span>
          <button
            type="button"
            disabled={wordCount === 0}
            onClick={handleSave}
            className="rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-40"
            style={{
              backgroundColor: 'var(--main)',
              color: 'hsl(var(--primary-foreground))',
            }}
          >
            Start Custom Test
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
