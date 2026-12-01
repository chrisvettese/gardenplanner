import { useRef } from 'react';
import Markdown from 'markdown-to-jsx';
import type { Note } from '../types';
import { DEFAULT_NOTE_FONT_SIZE } from '../state/useGardenPlan';
import { MIN_NOTE_WIDTH, minNoteHeight } from './constants';

interface NoteViewProps {
  note: Note;
  selected: boolean;
  scale: number;
  onSelect: () => void;
  onMove: (x: number, y: number) => void;
  onResize: (width: number, height: number) => void;
}

export default function NoteView({ note, selected, scale, onSelect, onMove, onResize }: NoteViewProps) {
  const fontSize = note.fontSize ?? DEFAULT_NOTE_FONT_SIZE;
  const dragState = useRef<{ startScreenX: number; startScreenY: number; startX: number; startY: number; moved: boolean } | null>(null);
  const resizeState = useRef<{ startScreenX: number; startScreenY: number; startWidth: number; startHeight: number } | null>(null);

  function handlePointerDown(e: React.PointerEvent) {
    e.stopPropagation();
    (e.target as Element).setPointerCapture(e.pointerId);
    dragState.current = { startScreenX: e.clientX, startScreenY: e.clientY, startX: note.x, startY: note.y, moved: false };
  }

  function handlePointerMove(e: React.PointerEvent) {
    const drag = dragState.current;
    if (!drag) return;
    const dx = (e.clientX - drag.startScreenX) / scale;
    const dy = (e.clientY - drag.startScreenY) / scale;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) drag.moved = true;
    if (drag.moved) onMove(drag.startX + dx, drag.startY + dy);
  }

  function handlePointerUp(e: React.PointerEvent) {
    e.stopPropagation();
    if (!dragState.current?.moved) onSelect();
    dragState.current = null;
  }

  function handleResizePointerDown(e: React.PointerEvent) {
    e.stopPropagation();
    (e.target as Element).setPointerCapture(e.pointerId);
    resizeState.current = { startScreenX: e.clientX, startScreenY: e.clientY, startWidth: note.width, startHeight: note.height };
  }

  function handleResizePointerMove(e: React.PointerEvent) {
    const resize = resizeState.current;
    if (!resize) return;
    const dx = (e.clientX - resize.startScreenX) / scale;
    const dy = (e.clientY - resize.startScreenY) / scale;
    // Width and height track the drag independently — a note's aspect ratio
    // has no reason to stay fixed; a single short line of text wants a
    // short, wide box, not a square one.
    const width = Math.max(MIN_NOTE_WIDTH, Math.round(resize.startWidth + dx));
    const height = Math.max(minNoteHeight(fontSize), Math.round(resize.startHeight + dy));
    onResize(width, height);
  }

  function handleResizePointerUp(e: React.PointerEvent) {
    e.stopPropagation();
    resizeState.current = null;
  }

  return (
    <div
      className={`gp-note${selected ? ' gp-note--selected' : ''}`}
      style={{ left: note.x, top: note.y, width: note.width, height: note.height, background: note.color, fontSize }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {note.image && <img src={note.image} alt="" className="gp-note__image" draggable={false} />}
      {(note.text || !note.image) && (
        <div className={`gp-note__text${note.image ? ' gp-note__text--caption' : ''}`}>
          {note.text ? (
            note.markdown ? (
              <Markdown options={{ disableParsingRawHTML: true, forceBlock: true }} className="gp-note__markdown">
                {note.text}
              </Markdown>
            ) : (
              note.text
            )
          ) : (
            note.image ? '' : 'Note'
          )}
        </div>
      )}
      {selected && (
        <div
          className="gp-note__resize-handle"
          onPointerDown={handleResizePointerDown}
          onPointerMove={handleResizePointerMove}
          onPointerUp={handleResizePointerUp}
          title="Drag to resize"
        />
      )}
    </div>
  );
}
