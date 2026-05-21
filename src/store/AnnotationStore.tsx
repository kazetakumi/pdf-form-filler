import React, {
  createContext,
  useContext,
  useReducer,
  type Dispatch,
} from 'react';
import type { Annotation, PageMetadata, ToolMode } from './types';
import { saveLastUsedStyle, loadLastUsedStyle } from './persistence';

// ── State ────────────────────────────────────────────────────────────────────

export interface PendingImage {
  dataUrl: string;
  sourceFileName: string;
}

interface StoreState {
  currentPdfFile: File | null;
  annotations: Annotation[];
  pageMetadata: Map<number, PageMetadata>;
  toolMode: ToolMode;
  selectedAnnotationId: string | null;
  editingAnnotationId: string | null;
  undoStack: Annotation[][];
  redoStack: Annotation[][];
  /** Set when the user has picked an image file and the Image tool is waiting for drag-placement. */
  pendingImage: PendingImage | null;
}

const initialState: StoreState = {
  currentPdfFile: null,
  annotations: [],
  pageMetadata: new Map(),
  toolMode: 'none',
  selectedAnnotationId: null,
  editingAnnotationId: null,
  undoStack: [],
  redoStack: [],
  pendingImage: null,
};

// ── Actions ──────────────────────────────────────────────────────────────────

type StoreAction =
  | { type: 'SET_PDF'; payload: File }
  | { type: 'CLEAR_DOCUMENT' }
  | { type: 'ADD_ANNOTATION'; payload: Annotation }
  | { type: 'UPDATE_ANNOTATION'; payload: { id: string; changes: Partial<Annotation> } }
  | { type: 'DELETE_ANNOTATION'; payload: { id: string } }
  | { type: 'MOVE_ANNOTATION'; payload: { id: string; x: number; y: number } }
  | { type: 'RESIZE_ANNOTATION'; payload: { id: string; x: number; y: number; width: number; height: number } }
  | { type: 'SET_PAGE_METADATA'; payload: PageMetadata }
  | { type: 'SET_TOOL_MODE'; payload: ToolMode }
  | { type: 'SET_PENDING_IMAGE'; payload: PendingImage | null }
  | { type: 'SET_SELECTED_ANNOTATION'; payload: { id: string | null } }
  | { type: 'SET_EDITING_ANNOTATION'; payload: { id: string | null } }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'LOAD_ANNOTATIONS'; payload: { annotations: Annotation[] } };

// ── Reducer ──────────────────────────────────────────────────────────────────

function reducer(state: StoreState, action: StoreAction): StoreState {
  switch (action.type) {
    case 'SET_PDF':
      return {
        ...initialState,
        currentPdfFile: action.payload,
      };

    case 'CLEAR_DOCUMENT':
      return { ...initialState };

    case 'ADD_ANNOTATION': {
      const annotation =
        action.payload.kind === 'text'
          ? { ...action.payload, ...loadLastUsedStyle() }
          : action.payload;
      return {
        ...state,
        annotations: [...state.annotations, annotation],
        undoStack: [...state.undoStack, state.annotations],
        redoStack: [],
      };
    }

    case 'UPDATE_ANNOTATION': {
      const { id, changes } = action.payload;
      const updatedAnnotations = state.annotations.map((ann) =>
        ann.id === id ? ({ ...ann, ...changes } as Annotation) : ann
      );
      const updatedAnn = updatedAnnotations.find((ann) => ann.id === id);
      if (
        updatedAnn &&
        updatedAnn.kind === 'text' &&
        ('fontFamily' in changes || 'fontSize' in changes || 'color' in changes)
      ) {
        saveLastUsedStyle({
          fontFamily: updatedAnn.fontFamily,
          fontSize: updatedAnn.fontSize,
          color: updatedAnn.color,
        });
      }
      return {
        ...state,
        annotations: updatedAnnotations,
      };
    }

    case 'DELETE_ANNOTATION':
      return {
        ...state,
        annotations: state.annotations.filter(
          (ann) => ann.id !== action.payload.id
        ),
        undoStack: [...state.undoStack, state.annotations],
        redoStack: [],
      };

    case 'MOVE_ANNOTATION':
      return {
        ...state,
        annotations: state.annotations.map((ann) =>
          ann.id === action.payload.id
            ? { ...ann, x: action.payload.x, y: action.payload.y }
            : ann
        ),
        undoStack: [...state.undoStack, state.annotations],
        redoStack: [],
      };

    case 'RESIZE_ANNOTATION':
      return {
        ...state,
        annotations: state.annotations.map((ann) =>
          ann.id === action.payload.id
            ? {
                ...ann,
                x: action.payload.x,
                y: action.payload.y,
                width: action.payload.width,
                height: action.payload.height,
              }
            : ann
        ),
        undoStack: [...state.undoStack, state.annotations],
        redoStack: [],
      };

    case 'SET_PAGE_METADATA': {
      const next = new Map(state.pageMetadata);
      next.set(action.payload.pageIndex, action.payload);
      return { ...state, pageMetadata: next };
    }

    case 'SET_TOOL_MODE':
      return {
        ...state,
        toolMode: action.payload,
        // Clear pending image whenever we leave image mode
        pendingImage: action.payload === 'image' ? state.pendingImage : null,
      };

    case 'SET_PENDING_IMAGE':
      return { ...state, pendingImage: action.payload };

    case 'SET_SELECTED_ANNOTATION':
      return { ...state, selectedAnnotationId: action.payload.id };

    case 'SET_EDITING_ANNOTATION':
      return { ...state, editingAnnotationId: action.payload.id };

    case 'UNDO': {
      if (state.undoStack.length === 0) return state;
      const undoStack = [...state.undoStack];
      const previousAnnotations = undoStack.pop()!;
      return {
        ...state,
        annotations: previousAnnotations,
        undoStack,
        redoStack: [...state.redoStack, state.annotations],
      };
    }

    case 'REDO': {
      if (state.redoStack.length === 0) return state;
      const redoStack = [...state.redoStack];
      const nextAnnotations = redoStack.pop()!;
      return {
        ...state,
        annotations: nextAnnotations,
        undoStack: [...state.undoStack, state.annotations],
        redoStack,
      };
    }

    case 'LOAD_ANNOTATIONS':
      return {
        ...state,
        annotations: action.payload.annotations,
        undoStack: [],
        redoStack: [],
      };

    default:
      return state;
  }
}

// ── Context ──────────────────────────────────────────────────────────────────

interface StoreContextValue {
  state: StoreState;
  dispatch: Dispatch<StoreAction>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function AnnotationStoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <StoreContext.Provider value={{ state, dispatch }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useAnnotationStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error(
      'useAnnotationStore must be used within AnnotationStoreProvider'
    );
  }
  return ctx;
}
