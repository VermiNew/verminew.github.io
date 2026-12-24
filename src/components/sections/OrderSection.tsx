import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import FocusTrap from 'focus-trap-react';
import { useTheme } from '@/context/hooks/useTheme';
import { isDarkTheme } from '@/utils/themeUtils';
import { useTranslation } from 'react-i18next';
import {
  MdDownload,
  MdEmail,
  MdContentCopy,
  MdCheck,
  MdArrowBack,
  MdAttachFile,
  MdChevronRight,
  MdClose,
  MdEdit,
  MdWarningAmber,
  MdDeleteOutline,
} from 'react-icons/md';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { useAnimation } from '@/context/hooks/useAnimation';
import { socialConfig } from '@/config/social';
import { PrivacyPolicyModal } from '@/components/legal/PrivacyPolicyModal';

// ── Constants ──────────────────────────────────────────────────────────────────
const MAX_TOTAL_SIZE_BYTES = 20 * 1024 * 1024;
const ACCEPTED_TYPES = 'image/*,.pdf,.zip,.txt,.doc,.docx';
const SESSION_KEY = 'order-form-data';
// ───────────────────────────────────────────────────────────────────────────────

// ── Types ──────────────────────────────────────────────────────────────────────
type Step = 'basics' | 'contact' | 'project' | 'details' | 'extras' | 'summary';
const TOTAL_STEPS = 5;

interface FormData {
  name: string;
  email: string;
  phone: string;
  clientType: string;
  contactMethod: string;
  source: string;
  type: string;
  deadline: string;
  existingProject: string;
  budget: string;
  description: string;
  contentReady: string;
  hasDomain: string;
  references: string;
}

interface OrderPayload extends FormData {
  id: string;
  createdAt: string;
}

const emptyForm: FormData = {
  name: '',
  email: '',
  phone: '',
  clientType: '',
  contactMethod: '',
  source: '',
  type: '',
  deadline: '',
  existingProject: '',
  budget: '',
  description: '',
  contentReady: '',
  hasDomain: '',
  references: '',
};

const loadSavedForm = (): FormData => {
  try {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (saved) return { ...emptyForm, ...JSON.parse(saved) };
  } catch { /* ignore */ }
  return emptyForm;
};
// ───────────────────────────────────────────────────────────────────────────────

// ── Entry styled components ────────────────────────────────────────────────────
// The section shows what the form asks for (a real sequence of steps) and one
// button that opens it, instead of a blurred fake form.
const Description = styled.p`
  max-width: 62ch;
  font-size: 1.1rem;
  line-height: 1.65;
`;

const EntrySheet = styled.div`
  margin-top: 2rem;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.5rem;
  padding: 1.75rem 2rem;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    padding: 1.4rem 1.25rem;

    & > button {
      width: 100%;
    }
  }
`;

const StepsList = styled.ol`
  list-style: none;
  counter-reset: order-step;
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem 1.75rem;

  li {
    counter-increment: order-step;
    display: inline-flex;
    align-items: baseline;
    gap: 0.5rem;
    font-weight: 700;
  }

  li::before {
    content: counter(order-step);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.5rem;
    height: 1.5rem;
    border: 1px solid ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.link};
    font-size: 0.8rem;
    font-weight: 700;
    transform: translateY(-0.05em);
  }
`;

// ───────────────────────────────────────────────────────────────────────────────

// ── Modal styled components ────────────────────────────────────────────────────
const ModalBackdrop = styled(motion.div)`
  position: fixed;
  inset: 0;
  background: ${({ theme }) => theme.colors.overlay};
  z-index: 1000;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 2rem;
  overflow-y: auto;
`;

const ModalContainer = styled(motion.div) <{ $isDark: boolean }>`
  width: 100%;
  max-width: 740px;
  margin: auto;
  padding: 2.5rem;
  border-radius: 8px;
  background: ${({ theme, $isDark }) =>
    $isDark ? theme.colors.surface : theme.colors.background};
  border: 1px solid ${({ theme }) => `${theme.colors.primary}20`};
  box-shadow: ${({ theme }) => theme.shadows.large};
  position: relative;
  flex-shrink: 0;
`;

const ModalCloseButton = styled.button`
  position: absolute;
  top: 1.25rem;
  right: 1.25rem;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 50%;
  border: none;
  background: ${({ theme }) => `${theme.colors.primary}15`};
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  transition: background 0.2s, color 0.2s;

  &:hover {
    background: ${({ theme }) => `${theme.colors.primary}30`};
    color: ${({ theme }) => theme.colors.text};
  }
`;

const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
  padding-right: 2.5rem;
`;

const ModalTitle = styled.h2`
  font-size: 1.4rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
`;

const ClearButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.4rem 0.75rem;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.8rem;
  font-family: inherit;
  cursor: pointer;
  transition: color 0.2s, background 0.2s;

  &:hover {
    color: ${({ theme }) => theme.colors.error};
    background: ${({ theme }) => `${theme.colors.error}15`};
  }
`;
// ───────────────────────────────────────────────────────────────────────────────

// ── Form styled components ─────────────────────────────────────────────────────
const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
`;

const Label = styled.label<{ $required?: boolean }>`
  font-size: 0.9rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};

  ${({ $required, theme }) => $required && `
    &::after {
      content: ' *';
      color: ${theme.colors.error};
    }
  `}
`;

const FieldHint = styled.span`
  font-size: 0.78rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  opacity: 0.75;
`;

const inputStyles = `
  width: 100%;
  padding: 0.85rem 1rem;
  border-radius: 4px;
  font-size: 1rem;
  font-family: inherit;
  transition: border-color 0.2s, box-shadow 0.2s;
  outline: none;
  box-sizing: border-box;
`;

const Input = styled.input<{ $isDark: boolean }>`
  ${inputStyles}
  background: ${({ theme, $isDark }) =>
    $isDark ? `${theme.colors.background}cc` : `${theme.colors.surface}cc`};
  border: 1.5px solid ${({ theme }) => `${theme.colors.primary}30`};
  color: ${({ theme }) => theme.colors.text};

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 3px ${({ theme }) => `${theme.colors.primary}20`};
  }

  &::placeholder {
    color: ${({ theme }) => theme.colors.textSecondary};
    opacity: 0.6;
  }
`;

const Select = styled.select<{ $isDark: boolean }>`
  ${inputStyles}
  background: ${({ theme, $isDark }) =>
    $isDark ? `${theme.colors.background}cc` : `${theme.colors.surface}cc`};
  border: 1.5px solid ${({ theme }) => `${theme.colors.primary}30`};
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 1rem center;
  padding-right: 2.5rem;

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 3px ${({ theme }) => `${theme.colors.primary}20`};
  }
`;

const Textarea = styled.textarea<{ $isDark: boolean }>`
  ${inputStyles}
  background: ${({ theme, $isDark }) =>
    $isDark ? `${theme.colors.background}cc` : `${theme.colors.surface}cc`};
  border: 1.5px solid ${({ theme }) => `${theme.colors.primary}30`};
  color: ${({ theme }) => theme.colors.text};
  resize: vertical;
  min-height: 140px;

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 3px ${({ theme }) => `${theme.colors.primary}20`};
  }

  &::placeholder {
    color: ${({ theme }) => theme.colors.textSecondary};
    opacity: 0.6;
  }
`;

const FileInputWrapper = styled.div<{ $isDark: boolean; $hasError: boolean }>`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.85rem 1rem;
  border-radius: 4px;
  border: 1.5px ${({ $hasError, theme }) =>
    $hasError ? theme.colors.error : `${theme.colors.primary}30`} dashed;
  background: ${({ theme, $isDark }) =>
    $isDark ? `${theme.colors.background}cc` : `${theme.colors.surface}cc`};
  cursor: pointer;
  transition: border-color 0.2s;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
  }

  input {
    display: none;
  }
`;

const FileCount = styled.span<{ $hasError: boolean }>`
  font-size: 0.9rem;
  color: ${({ $hasError, theme }) =>
    $hasError ? theme.colors.error : theme.colors.textSecondary};
`;

const DeadlineWarning = styled(motion.div)`
  margin-top: 0.5rem;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.warning};
  background: ${({ theme }) => `${theme.colors.warning}14`};
  color: ${({ theme }) => theme.colors.warning};
  font-size: 0.85rem;
  line-height: 1.5;
  display: flex;
  gap: 0.5rem;
  align-items: flex-start;
`;

const FormNav = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 0.5rem;
  gap: 1rem;
`;

const StepIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.75rem;
`;

const ProgressBarTrack = styled.div`
  flex: 1;
  height: 4px;
  border-radius: 2px;
  background: ${({ theme }) => `${theme.colors.primary}20`};
  overflow: hidden;
`;

const ProgressBarFill = styled.div<{ $progress: number }>`
  height: 100%;
  border-radius: 2px;
  background: ${({ theme }) => theme.colors.primary};
  width: ${({ $progress }) => $progress}%;
  transition: width 0.4s ease;
`;

const StepLabel = styled.span`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  white-space: nowrap;
`;

const FieldError = styled(motion.span)`
  font-size: 0.78rem;
  color: ${({ theme }) => theme.colors.error};
  margin-top: -0.15rem;
`;

const CheckboxRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
`;

const CheckboxInput = styled.input`
  appearance: none;
  width: 1.25rem;
  height: 1.25rem;
  min-width: 1.25rem;
  border-radius: 5px;
  border: 2px solid ${({ theme }) => `${theme.colors.primary}40`};
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  margin-top: 0.1rem;
  cursor: pointer;

  &:checked {
    border-color: ${({ theme }) => theme.colors.primary};
    background: ${({ theme }) => theme.colors.primary};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 2px;
  }

  &::after {
    content: '';
    width: 0.4rem;
    height: 0.65rem;
    border: solid transparent;
    border-width: 0 2.5px 2.5px 0;
    transform: rotate(45deg) translateY(-1px);
  }

  &:checked::after {
    border-color: ${({ theme }) => theme.colors.background};
  }
`;

const CheckboxText = styled(FieldHint)`
  opacity: 1;

  label {
    cursor: pointer;
  }
`;
// ───────────────────────────────────────────────────────────────────────────────

const InlineLinkButton = styled.button`
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  color: ${({ theme }) => theme.colors.primary};
  text-decoration: underline;
  cursor: pointer;

  &:hover {
    text-decoration: none;
  }
`;

// ── Confirm dialog styled components ───────────────────────────────────────────
const ConfirmBackdrop = styled(motion.div)`
  position: fixed;
  inset: 0;
  background: ${({ theme }) => theme.colors.overlay};
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
`;

const ConfirmBox = styled(motion.div)<{ $isDark: boolean }>`
  width: 100%;
  max-width: 400px;
  padding: 2rem;
  border-radius: 8px;
  background: ${({ theme, $isDark }) =>
    $isDark ? theme.colors.surface : theme.colors.background};
  border: 1px solid ${({ theme }) => `${theme.colors.primary}20`};
  box-shadow: ${({ theme }) => theme.shadows.large};
  text-align: center;
`;

const ConfirmIcon = styled.div`
  width: 3rem;
  height: 3rem;
  margin: 0 auto 1rem;
  border-radius: 50%;
  background: ${({ theme }) => `${theme.colors.error}18`};
  color: ${({ theme }) => theme.colors.error};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
`;

const ConfirmMessage = styled.p`
  font-size: 0.95rem;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 0.5rem;
  white-space: pre-line;
`;

const ConfirmHint = styled.p`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.info};
  margin: 0 0 1.5rem;
`;

const ConfirmActions = styled.div`
  display: flex;
  gap: 0.75rem;
  justify-content: center;
`;
// ───────────────────────────────────────────────────────────────────────────────

// ── Summary styled components ──────────────────────────────────────────────────
const SummaryTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  margin: 0 0 0.25rem 0;
`;

const SummarySubtitle = styled.p`
  font-size: 1rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0 0 2rem 0;
`;

const IdBox = styled.button<{ $isDark: boolean; $copied: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 1rem 1.25rem;
  border-radius: 6px;
  border: 2px solid ${({ theme, $copied }) =>
    $copied ? theme.colors.primary : `${theme.colors.primary}40`};
  background: ${({ theme }) => `${theme.colors.primary}10`};
  cursor: pointer;
  transition: border-color 0.2s, transform 0.1s;
  margin-bottom: 2rem;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
  }

  &:active {
    transform: scale(0.99);
  }
`;

const IdLabel = styled.span`
  font-size: 0.8rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
  display: block;
  text-align: left;
`;

const IdValue = styled.span`
  font-family: 'Courier New', monospace;
  font-size: 0.95rem;
  color: ${({ theme }) => theme.colors.text};
  word-break: break-all;
  text-align: left;
`;

const IdCopyHint = styled.span`
  font-size: 0.75rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  white-space: nowrap;
  margin-left: 0.5rem;
  flex-shrink: 0;
`;

const ActionGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1rem;

  @media (max-width: 520px) {
    grid-template-columns: 1fr;
  }
`;

const DownloadRow = styled.div`
  margin-bottom: 1.5rem;
`;

const ManualSection = styled(motion.div) <{ $isDark: boolean }>`
  margin-top: 1.5rem;
  padding: 1.25rem 1.5rem;
  border-radius: 6px;
  background: ${({ theme, $isDark }) =>
    $isDark ? `${theme.colors.background}99` : `${theme.colors.surface}99`};
  border: 1px solid ${({ theme }) => `${theme.colors.primary}20`};
`;

const ManualTitle = styled.h3`
  font-size: 0.95rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.primary};
  margin: 0 0 1rem 0;
`;

const ManualRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  margin-bottom: 0.85rem;

  &:last-child {
    margin-bottom: 0;
  }
`;

const ManualRowLabel = styled.span`
  font-size: 0.8rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const ManualRowValue = styled.span`
  font-size: 0.95rem;
  color: ${({ theme }) => theme.colors.text};
  font-family: 'Courier New', monospace;
  word-break: break-all;
`;

const BackRow = styled.div`
  display: flex;
  justify-content: flex-start;
  margin-top: 1.5rem;
`;
// ───────────────────────────────────────────────────────────────────────────────

// ── Stable IDs for aria relationships ─────────────────────────────────────────
const MODAL_TITLE_ID = 'order-modal-title';
const CONFIRM_MESSAGE_ID = 'order-confirm-message';
const CONFIRM_HINT_ID = 'order-confirm-hint';
const NAME_ERROR_ID = 'order-name-error';
const EMAIL_ERROR_ID = 'order-email-error';
const CLIENT_TYPE_ERROR_ID = 'order-client-type-error';
const CONTACT_METHOD_ERROR_ID = 'order-contact-method-error';
const PROJECT_TYPE_ERROR_ID = 'order-project-type-error';
const EXISTING_PROJECT_ERROR_ID = 'order-existing-project-error';
const BUDGET_ERROR_ID = 'order-budget-error';
const DEADLINE_ERROR_ID = 'order-deadline-error';
const DESCRIPTION_ERROR_ID = 'order-description-error';
const CONTENT_READY_ERROR_ID = 'order-content-ready-error';
const DOMAIN_ERROR_ID = 'order-domain-error';
// ───────────────────────────────────────────────────────────────────────────────

// ── Required field lists per step ─────────────────────────────────────────────
const REQUIRED_BASICS: (keyof FormData)[] = ['name', 'email'];
const REQUIRED_CONTACT: (keyof FormData)[] = ['clientType', 'contactMethod'];
const REQUIRED_PROJECT: (keyof FormData)[] = ['type', 'existingProject', 'budget'];
const REQUIRED_DETAILS: (keyof FormData)[] = ['deadline', 'description', 'contentReady'];
const REQUIRED_EXTRAS: (keyof FormData)[] = ['hasDomain'];
// ───────────────────────────────────────────────────────────────────────────────

// ── Animation variants ─────────────────────────────────────────────────────────
const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.96, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
  exit: { opacity: 0, scale: 0.96, y: 10, transition: { duration: 0.2 } },
};

const slideVariants = {
  initial: (dir: number) => ({ opacity: 0, x: dir * 40, y: 8 }),
  animate: { opacity: 1, x: 0, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
  exit: (dir: number) => ({ opacity: 0, x: dir * -40, y: -8, transition: { duration: 0.25 } }),
};
// ───────────────────────────────────────────────────────────────────────────────

export const OrderSection: React.FC = () => {
  const { t } = useTranslation();
  const { themeMode } = useTheme();
  const isDark = useMemo(() => isDarkTheme(themeMode), [themeMode]);
  const { reducedMotion } = useAnimation();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewButtonRef = useRef<HTMLButtonElement>(null);
  const confirmBoxRef = useRef<HTMLDivElement>(null);

  // ── Modal state ──────────────────────────────────────────────────────────────
  const [modalOpen, setModalOpen] = useState(false);

  // ── Form state ───────────────────────────────────────────────────────────────
  const [step, setStep] = useState<Step>('basics');
  const [slideDir, setSlideDir] = useState(1);
  const [touched, setTouched] = useState<Set<string>>(new Set());
  const [form, setForm] = useState<FormData>(loadSavedForm);
  const [rodoConsent, setRodoConsent] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [fileSizeError, setFileSizeError] = useState(false);

  // ── Summary state ────────────────────────────────────────────────────────────
  const [orderId, setOrderId] = useState('');
  const [copied, setCopied] = useState(false);
  const [zipFailed, setZipFailed] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);

  // ── Confirm dialog state ───────────────────────────────────────────────────
  const [confirmAction, setConfirmAction] = useState<'close' | 'clear' | null>(null);

  // ── Legal modals state ────────────────────────────────────────────────────
  const [privacyOpen, setPrivacyOpen] = useState(false);

  // ── Lock body scroll when modal is open ──────────────────────────────────────
  useEffect(() => {
    document.body.style.overflow = modalOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [modalOpen]);

  // ── Save form to sessionStorage ──────────────────────────────────────────────
  useEffect(() => {
    try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(form)); }
    catch { /* ignore */ }
  }, [form]);

  // ── Check if form has data ─────────────────────────────────────────────────
  const isFormDirty = useMemo(
    () => Object.values(form).some((v) => v.trim() !== ''),
    [form]
  );

  // ── Close with confirmation ────────────────────────────────────────────────
  const confirmClose = useCallback(() => {
    if (isFormDirty && step !== 'summary') {
      setConfirmAction('close');
      return;
    }
    setModalOpen(false);
  }, [isFormDirty, step]);

  const handleConfirmNo = useCallback(() => {
    setConfirmAction(null);
  }, []);

  // ── Close on Escape ──────────────────────────────────────────────────────────
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !modalOpen || privacyOpen) return;

      if (confirmAction) {
        handleConfirmNo();
      } else {
        confirmClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [modalOpen, privacyOpen, confirmAction, confirmClose, handleConfirmNo]);

  // ── Handlers ─────────────────────────────────────────────────────────────────
  const openModal = useCallback(() => setModalOpen(true), []);

  const handleClearRequest = useCallback(() => {
    setConfirmAction('clear');
  }, []);

  const handleClearForm = useCallback(() => {
    setForm(emptyForm);
    setRodoConsent(false);
    setFiles([]);
    setFileSizeError(false);
    setTouched(new Set());
    setStep('basics');
    sessionStorage.removeItem(SESSION_KEY);
  }, []);

  const handleConfirmYes = useCallback(() => {
    if (confirmAction === 'close') {
      setModalOpen(false);
    } else if (confirmAction === 'clear') {
      handleClearForm();
    }
    setConfirmAction(null);
  }, [confirmAction, handleClearForm]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      setForm((prev) => ({ ...prev, [name]: value }));
      setTouched((prev) => new Set(prev).add(name));
    },
    []
  );

  // ── Validation ──────────────────────────────────────────────────────────────
  const isEmailValid = useCallback(
    (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    []
  );

  const isFieldMissing = useCallback(
    (field: keyof FormData) => touched.has(field) && form[field].trim() === '',
    [form, touched]
  );

  const isEmailError = useMemo(
    () => touched.has('email') && form.email.trim() !== '' && !isEmailValid(form.email),
    [form.email, touched, isEmailValid]
  );
  const isNameMissing = isFieldMissing('name');
  const isEmailMissing = isFieldMissing('email');
  const isClientTypeMissing = isFieldMissing('clientType');
  const isContactMethodMissing = isFieldMissing('contactMethod');
  const isProjectTypeMissing = isFieldMissing('type');
  const isExistingProjectMissing = isFieldMissing('existingProject');
  const isBudgetMissing = isFieldMissing('budget');
  const isDeadlineMissing = isFieldMissing('deadline');
  const isDescriptionMissing = isFieldMissing('description');
  const isContentReadyMissing = isFieldMissing('contentReady');

  const isBasicsValid = useMemo(
    () => REQUIRED_BASICS.every((f) => form[f].trim() !== '') && isEmailValid(form.email),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [form.name, form.email, isEmailValid]
  );

  const isContactValid = useMemo(
    () => REQUIRED_CONTACT.every((f) => form[f].trim() !== ''),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [form.clientType, form.contactMethod]
  );

  const isProjectValid = useMemo(
    () => REQUIRED_PROJECT.every((f) => form[f].trim() !== ''),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [form.type, form.budget, form.existingProject]
  );

  const isDetailsValid = useMemo(
    () => REQUIRED_DETAILS.every((f) => form[f].trim() !== ''),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [form.deadline, form.description, form.contentReady]
  );

  const isExtrasValid = useMemo(
    () => REQUIRED_EXTRAS.every((f) => form[f].trim() !== '') && !fileSizeError && rodoConsent,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [form.hasDomain, fileSizeError, rodoConsent]
  );

  const markTouched = useCallback((fields: (keyof FormData)[]) => {
    setTouched((prev) => {
      const next = new Set(prev);
      fields.forEach((f) => next.add(f));
      return next;
    });
  }, []);

  const goNext = useCallback((nextStep: Step) => {
    setSlideDir(1);
    setStep(nextStep);
  }, []);

  const goBack = useCallback((prevStep: Step) => {
    setSlideDir(-1);
    setStep(prevStep);
  }, []);

  const handleNextToContact = useCallback(() => {
    markTouched(REQUIRED_BASICS);
    if (!isBasicsValid) return;
    goNext('contact');
  }, [isBasicsValid, markTouched, goNext]);

  const handleNextToProject = useCallback(() => {
    markTouched(REQUIRED_CONTACT);
    if (!isContactValid) return;
    goNext('project');
  }, [isContactValid, markTouched, goNext]);

  const handleNextToDetails = useCallback(() => {
    markTouched(REQUIRED_PROJECT);
    if (!isProjectValid) return;
    goNext('details');
  }, [isProjectValid, markTouched, goNext]);

  const handleNextToExtras = useCallback(() => {
    markTouched(REQUIRED_DETAILS);
    if (!isDetailsValid) return;
    goNext('extras');
  }, [isDetailsValid, markTouched, goNext]);

  const handleFiles = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    const total = selected.reduce((acc, f) => acc + f.size, 0);
    if (total > MAX_TOTAL_SIZE_BYTES) {
      setFileSizeError(true);
      setFiles([]);
    } else {
      setFileSizeError(false);
      setFiles(selected);
    }
  }, []);

  const handleGenerate = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      markTouched(REQUIRED_EXTRAS);
      if (!isExtrasValid) return;
      const id = crypto.randomUUID();
      setOrderId(id);
      goNext('summary');
    },
    [isExtrasValid, markTouched, goNext]
  );

  const handleBack = useCallback(() => {
    goBack('extras');
    setCopied(false);
    setManualOpen(false);
  }, [goBack]);

  const handleCopyId = useCallback(async () => {
    await navigator.clipboard.writeText(orderId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [orderId]);

  const orderArchiveName = `zamowienie-${orderId}.zip`;

  const handleDownloadZip = useCallback(async () => {
    setZipFailed(false);
    try {
      // Loaded only when someone actually downloads an order, not with the page.
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();
      const payload: OrderPayload = {
        id: orderId,
        createdAt: new Date().toISOString(),
        ...form,
      };
      zip.file(`zamowienie-${orderId}.json`, JSON.stringify(payload, null, 2));
      files.forEach((file) => { zip.file(file.name, file); });
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = orderArchiveName;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setZipFailed(true);
    }
  }, [orderId, form, files, orderArchiveName]);

  const handleOpenMailClient = useCallback(() => {
    const subject = encodeURIComponent(t('order.summary.mailSubject', { id: orderId }));
    const body = encodeURIComponent(
      t('order.summary.mailBody', { id: orderId, filename: orderArchiveName, date: new Date().toLocaleString() })
    );
    window.location.href = `mailto:${socialConfig.email.address}?subject=${subject}&body=${body}`;
  }, [orderId, orderArchiveName, t]);

  // ── Render ───────────────────────────────────────────────────────────────────
  const deadlineOptions = t('order.form.deadlineOptions', { returnObjects: true }) as string[];
  const isStrictDeadline = form.deadline !== '' && form.deadline !== deadlineOptions[deadlineOptions.length - 1];

  return (
    <Section id="order" title={t('order.title')}>

      <Description>{t('order.description')}</Description>

      <EntrySheet>
        <StepsList aria-label={t('order.form.stepLabel', { current: 1, total: TOTAL_STEPS })}>
          <li>{t('order.form.stepBasic')}</li>
          <li>{t('order.form.stepContact')}</li>
          <li>{t('order.form.stepProject')}</li>
          <li>{t('order.form.stepDetails')}</li>
          <li>{t('order.form.stepExtras')}</li>
        </StepsList>
        <Button ref={previewButtonRef} size="large" onClick={openModal}>
          <MdEdit aria-hidden="true" />
          {t('order.preview.cta')}
        </Button>
      </EntrySheet>

      {/* ── Modal ── */}
      <AnimatePresence>
        {modalOpen && (
          <ModalBackdrop
            key="backdrop"
            variants={!reducedMotion ? backdropVariants : undefined}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={confirmClose}
          >
            <FocusTrap
              paused={Boolean(confirmAction || privacyOpen)}
              focusTrapOptions={{
                allowOutsideClick: true,
                returnFocusOnDeactivate: true,
                setReturnFocus: () => previewButtonRef.current ?? false,
              }}
            >
              <ModalContainer
                $isDark={isDark}
                variants={!reducedMotion ? modalVariants : undefined}
                initial="hidden"
                animate="visible"
                exit="exit"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby={MODAL_TITLE_ID}
              >
                <ModalCloseButton
                  onClick={confirmClose}
                  aria-label={t('order.modal.close')}
                  type="button"
                >
                  <MdClose aria-hidden="true" />
                </ModalCloseButton>

                <ModalHeader>
                  <ModalTitle id={MODAL_TITLE_ID}>{t('order.title')}</ModalTitle>
                {step !== 'summary' && isFormDirty && (
                  <ClearButton type="button" onClick={handleClearRequest}>
                    <MdDeleteOutline size={16} />
                    {t('order.form.clear')}
                  </ClearButton>
                )}
              </ModalHeader>

              <AnimatePresence mode="wait" custom={slideDir}>
                {/* ── Step 1: Basic info (name, email, phone) ── */}
                {step === 'basics' && (
                  <motion.div
                    key="basics"
                    variants={!reducedMotion ? slideVariants : undefined}
                    custom={slideDir}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    <StepIndicator>
                      <ProgressBarTrack>
                        <ProgressBarFill $progress={Math.round(100 / TOTAL_STEPS)} />
                      </ProgressBarTrack>
                      <StepLabel>{t('order.form.stepLabel', { current: 1, total: TOTAL_STEPS })} — {t('order.form.stepBasic')}</StepLabel>
                    </StepIndicator>

                    <Field>
                      <Label htmlFor="order-name" $required>{t('order.form.name')}</Label>
                      <Input
                        $isDark={isDark}
                        id="order-name"
                        name="name"
                        type="text"
                        required
                        aria-invalid={isNameMissing || undefined}
                        aria-describedby={isNameMissing ? NAME_ERROR_ID : undefined}
                        placeholder={t('order.form.namePlaceholder')}
                        value={form.name}
                        onChange={handleChange}
                      />
                      {isNameMissing && (
                        <FieldError
                          id={NAME_ERROR_ID}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          {t('order.form.requiredField')}
                        </FieldError>
                      )}
                    </Field>

                    <Field>
                      <Label htmlFor="order-email" $required>{t('order.form.email')}</Label>
                      <Input
                        $isDark={isDark}
                        id="order-email"
                        name="email"
                        type="email"
                        required
                        aria-invalid={isEmailMissing || isEmailError || undefined}
                        aria-describedby={
                          isEmailMissing || isEmailError ? EMAIL_ERROR_ID : undefined
                        }
                        placeholder={t('order.form.emailPlaceholder')}
                        value={form.email}
                        onChange={handleChange}
                      />
                      {isEmailMissing && (
                        <FieldError
                          id={EMAIL_ERROR_ID}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          {t('order.form.requiredField')}
                        </FieldError>
                      )}
                      {isEmailError && (
                        <FieldError
                          id={EMAIL_ERROR_ID}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          {t('order.form.invalidEmail')}
                        </FieldError>
                      )}
                    </Field>

                    <Field>
                      <Label htmlFor="order-phone">{t('order.form.phone')}</Label>
                      <Input
                        $isDark={isDark}
                        id="order-phone"
                        name="phone"
                        type="tel"
                        placeholder={t('order.form.phonePlaceholder')}
                        value={form.phone}
                        onChange={handleChange}
                      />
                    </Field>

                    <FormNav>
                      <div />
                      <Button type="button" size="large" onClick={handleNextToContact} disabled={!isBasicsValid}>
                        {t('order.form.next')}
                        <MdChevronRight style={{ marginLeft: '0.25rem', verticalAlign: 'middle' }} />
                      </Button>
                    </FormNav>
                  </motion.div>
                )}

                {/* ── Step 2: Contact (clientType, contactMethod, source) ── */}
                {step === 'contact' && (
                  <motion.div
                    key="contact"
                    variants={!reducedMotion ? slideVariants : undefined}
                    custom={slideDir}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    <StepIndicator>
                      <ProgressBarTrack>
                        <ProgressBarFill $progress={Math.round(200 / TOTAL_STEPS)} />
                      </ProgressBarTrack>
                      <StepLabel>{t('order.form.stepLabel', { current: 2, total: TOTAL_STEPS })} — {t('order.form.stepContact')}</StepLabel>
                    </StepIndicator>

                    <Field>
                      <Label htmlFor="order-clientType" $required>{t('order.form.clientType')}</Label>
                      <Select
                        $isDark={isDark}
                        id="order-clientType"
                        name="clientType"
                        required
                        aria-invalid={isClientTypeMissing || undefined}
                        aria-describedby={
                          isClientTypeMissing ? CLIENT_TYPE_ERROR_ID : undefined
                        }
                        value={form.clientType}
                        onChange={handleChange}
                      >
                        <option value="" disabled>
                          {t('order.form.clientTypePlaceholder')}
                        </option>
                        {(t('order.form.clientTypeOptions', { returnObjects: true }) as string[]).map(
                          (opt) => <option key={opt} value={opt}>{opt}</option>
                        )}
                      </Select>
                      {isClientTypeMissing && (
                        <FieldError
                          id={CLIENT_TYPE_ERROR_ID}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          {t('order.form.requiredField')}
                        </FieldError>
                      )}
                    </Field>

                    <Field>
                      <Label htmlFor="order-contactMethod" $required>{t('order.form.contactMethod')}</Label>
                      <Select
                        $isDark={isDark}
                        id="order-contactMethod"
                        name="contactMethod"
                        required
                        aria-invalid={isContactMethodMissing || undefined}
                        aria-describedby={
                          isContactMethodMissing ? CONTACT_METHOD_ERROR_ID : undefined
                        }
                        value={form.contactMethod}
                        onChange={handleChange}
                      >
                        <option value="" disabled>
                          {t('order.form.contactMethodPlaceholder')}
                        </option>
                        {(t('order.form.contactMethodOptions', { returnObjects: true }) as string[]).map(
                          (opt) => <option key={opt} value={opt}>{opt}</option>
                        )}
                      </Select>
                      {isContactMethodMissing && (
                        <FieldError
                          id={CONTACT_METHOD_ERROR_ID}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          {t('order.form.requiredField')}
                        </FieldError>
                      )}
                    </Field>

                    <Field>
                      <Label htmlFor="order-source">{t('order.form.source')}</Label>
                      <Select
                        $isDark={isDark}
                        id="order-source"
                        name="source"
                        value={form.source}
                        onChange={handleChange}
                      >
                        <option value="" disabled>
                          {t('order.form.sourcePlaceholder')}
                        </option>
                        {(t('order.form.sourceOptions', { returnObjects: true }) as string[]).map(
                          (opt) => <option key={opt} value={opt}>{opt}</option>
                        )}
                      </Select>
                    </Field>

                    <FormNav>
                      <Button type="button" size="medium" variant="outline" onClick={() => goBack('basics')}>
                        <MdArrowBack style={{ marginRight: '0.4rem', verticalAlign: 'middle' }} />
                        {t('order.form.back')}
                      </Button>
                      <Button type="button" size="large" onClick={handleNextToProject} disabled={!isContactValid}>
                        {t('order.form.next')}
                        <MdChevronRight style={{ marginLeft: '0.25rem', verticalAlign: 'middle' }} />
                      </Button>
                    </FormNav>
                  </motion.div>
                )}

                {/* ── Step 3: Project (type, existingProject, budget) ── */}
                {step === 'project' && (
                  <motion.div
                    key="project"
                    variants={!reducedMotion ? slideVariants : undefined}
                    custom={slideDir}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    <StepIndicator>
                      <ProgressBarTrack>
                        <ProgressBarFill $progress={Math.round(300 / TOTAL_STEPS)} />
                      </ProgressBarTrack>
                      <StepLabel>{t('order.form.stepLabel', { current: 3, total: TOTAL_STEPS })} — {t('order.form.stepProject')}</StepLabel>
                    </StepIndicator>

                    <Field>
                      <Label htmlFor="order-type" $required>{t('order.form.type')}</Label>
                      <Select
                        $isDark={isDark}
                        id="order-type"
                        name="type"
                        required
                        aria-invalid={isProjectTypeMissing || undefined}
                        aria-describedby={
                          isProjectTypeMissing ? PROJECT_TYPE_ERROR_ID : undefined
                        }
                        value={form.type}
                        onChange={handleChange}
                      >
                        <option value="" disabled>
                          {t('order.form.typePlaceholder')}
                        </option>
                        {(t('order.form.typeOptions', { returnObjects: true }) as string[]).map(
                          (opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          )
                        )}
                      </Select>
                      {isProjectTypeMissing && (
                        <FieldError
                          id={PROJECT_TYPE_ERROR_ID}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          {t('order.form.requiredField')}
                        </FieldError>
                      )}
                    </Field>

                    <Field>
                      <Label htmlFor="order-existingProject" $required>{t('order.form.existingProject')}</Label>
                      <Select
                        $isDark={isDark}
                        id="order-existingProject"
                        name="existingProject"
                        required
                        aria-invalid={isExistingProjectMissing || undefined}
                        aria-describedby={
                          isExistingProjectMissing ? EXISTING_PROJECT_ERROR_ID : undefined
                        }
                        value={form.existingProject}
                        onChange={handleChange}
                      >
                        <option value="" disabled>
                          {t('order.form.existingProjectPlaceholder')}
                        </option>
                        {(t('order.form.existingProjectOptions', { returnObjects: true }) as string[]).map(
                          (opt) => <option key={opt} value={opt}>{opt}</option>
                        )}
                      </Select>
                      {isExistingProjectMissing && (
                        <FieldError
                          id={EXISTING_PROJECT_ERROR_ID}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          {t('order.form.requiredField')}
                        </FieldError>
                      )}
                    </Field>

                    <Field>
                      <Label htmlFor="order-budget" $required>{t('order.form.budget')}</Label>
                      <FieldHint>{t('order.form.budgetHint')}</FieldHint>
                      <Select
                        $isDark={isDark}
                        id="order-budget"
                        name="budget"
                        required
                        aria-invalid={isBudgetMissing || undefined}
                        aria-describedby={isBudgetMissing ? BUDGET_ERROR_ID : undefined}
                        value={form.budget}
                        onChange={handleChange}
                      >
                        <option value="" disabled>
                          {t('order.form.budgetPlaceholder')}
                        </option>
                        {(
                          t('order.form.budgetOptions', { returnObjects: true }) as string[]
                        ).map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </Select>
                      {isBudgetMissing && (
                        <FieldError
                          id={BUDGET_ERROR_ID}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          {t('order.form.requiredField')}
                        </FieldError>
                      )}
                    </Field>

                    <FormNav>
                      <Button type="button" size="medium" variant="outline" onClick={() => goBack('contact')}>
                        <MdArrowBack style={{ marginRight: '0.4rem', verticalAlign: 'middle' }} />
                        {t('order.form.back')}
                      </Button>
                      <Button type="button" size="large" onClick={handleNextToDetails} disabled={!isProjectValid}>
                        {t('order.form.next')}
                        <MdChevronRight style={{ marginLeft: '0.25rem', verticalAlign: 'middle' }} />
                      </Button>
                    </FormNav>
                  </motion.div>
                )}

                {/* ── Step 4: Details (deadline, description, contentReady) ── */}
                {step === 'details' && (
                  <motion.div
                    key="details"
                    variants={!reducedMotion ? slideVariants : undefined}
                    custom={slideDir}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    <StepIndicator>
                      <ProgressBarTrack>
                        <ProgressBarFill $progress={Math.round(400 / TOTAL_STEPS)} />
                      </ProgressBarTrack>
                      <StepLabel>{t('order.form.stepLabel', { current: 4, total: TOTAL_STEPS })} — {t('order.form.stepDetails')}</StepLabel>
                    </StepIndicator>

                    <Field>
                      <Label htmlFor="order-deadline" $required>{t('order.form.deadline')}</Label>
                      <Select
                        $isDark={isDark}
                        id="order-deadline"
                        name="deadline"
                        required
                        aria-invalid={isDeadlineMissing || undefined}
                        aria-describedby={isDeadlineMissing ? DEADLINE_ERROR_ID : undefined}
                        value={form.deadline}
                        onChange={handleChange}
                      >
                        <option value="" disabled>
                          {t('order.form.deadlinePlaceholder')}
                        </option>
                        {deadlineOptions.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </Select>
                      {isDeadlineMissing && (
                        <FieldError
                          id={DEADLINE_ERROR_ID}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          {t('order.form.requiredField')}
                        </FieldError>
                      )}
                      <AnimatePresence>
                        {isStrictDeadline && (
                          <DeadlineWarning
                            initial={{ opacity: 0, height: 0, marginTop: 0 }}
                            animate={{ opacity: 1, height: 'auto', marginTop: '0.5rem' }}
                            exit={{ opacity: 0, height: 0, marginTop: 0 }}
                            style={{ overflow: 'hidden' }}
                          >
                            <MdWarningAmber size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                            <span>{t('order.form.deadlineWarning')}</span>
                          </DeadlineWarning>
                        )}
                      </AnimatePresence>
                    </Field>

                    <Field>
                      <Label htmlFor="order-description" $required>
                        {t('order.form.description')}
                      </Label>
                      <Textarea
                        $isDark={isDark}
                        id="order-description"
                        name="description"
                        required
                        aria-invalid={isDescriptionMissing || undefined}
                        aria-describedby={
                          isDescriptionMissing ? DESCRIPTION_ERROR_ID : undefined
                        }
                        placeholder={t('order.form.descriptionPlaceholder')}
                        value={form.description}
                        onChange={handleChange}
                      />
                      {isDescriptionMissing && (
                        <FieldError
                          id={DESCRIPTION_ERROR_ID}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          {t('order.form.requiredField')}
                        </FieldError>
                      )}
                    </Field>

                    <Field>
                      <Label htmlFor="order-contentReady" $required>{t('order.form.contentReady')}</Label>
                      <Select
                        $isDark={isDark}
                        id="order-contentReady"
                        name="contentReady"
                        required
                        aria-invalid={isContentReadyMissing || undefined}
                        aria-describedby={
                          isContentReadyMissing ? CONTENT_READY_ERROR_ID : undefined
                        }
                        value={form.contentReady}
                        onChange={handleChange}
                      >
                        <option value="" disabled>
                          {t('order.form.contentReadyPlaceholder')}
                        </option>
                        {(t('order.form.contentReadyOptions', { returnObjects: true }) as string[]).map(
                          (opt) => <option key={opt} value={opt}>{opt}</option>
                        )}
                      </Select>
                      {isContentReadyMissing && (
                        <FieldError
                          id={CONTENT_READY_ERROR_ID}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          {t('order.form.requiredField')}
                        </FieldError>
                      )}
                    </Field>

                    <FormNav>
                      <Button type="button" size="medium" variant="outline" onClick={() => goBack('project')}>
                        <MdArrowBack style={{ marginRight: '0.4rem', verticalAlign: 'middle' }} />
                        {t('order.form.back')}
                      </Button>
                      <Button type="button" size="large" onClick={handleNextToExtras} disabled={!isDetailsValid}>
                        {t('order.form.next')}
                        <MdChevronRight style={{ marginLeft: '0.25rem', verticalAlign: 'middle' }} />
                      </Button>
                    </FormNav>
                  </motion.div>
                )}

                {/* ── Step 5: Extras (hasDomain, references, attachments + rodo) ── */}
                {step === 'extras' && (
                  <motion.div
                    key="extras"
                    variants={!reducedMotion ? slideVariants : undefined}
                    custom={slideDir}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    <StepIndicator>
                      <ProgressBarTrack>
                        <ProgressBarFill $progress={100} />
                      </ProgressBarTrack>
                      <StepLabel>{t('order.form.stepLabel', { current: 5, total: TOTAL_STEPS })} — {t('order.form.stepExtras')}</StepLabel>
                    </StepIndicator>

                    <form onSubmit={handleGenerate} noValidate>
                      <Field>
                        <Label htmlFor="order-hasDomain" $required>{t('order.form.hasDomain')}</Label>
                        <Select
                          $isDark={isDark}
                          id="order-hasDomain"
                          name="hasDomain"
                          required
                          value={form.hasDomain}
                          onChange={handleChange}
                          aria-invalid={isFieldMissing('hasDomain') || undefined}
                          aria-describedby={isFieldMissing('hasDomain') ? DOMAIN_ERROR_ID : undefined}
                        >
                          <option value="" disabled>
                            {t('order.form.hasDomainPlaceholder')}
                          </option>
                          {(t('order.form.hasDomainOptions', { returnObjects: true }) as string[]).map(
                            (opt) => <option key={opt} value={opt}>{opt}</option>
                          )}
                        </Select>
                        {isFieldMissing('hasDomain') && (
                          <FieldError id={DOMAIN_ERROR_ID} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            {t('order.form.requiredField')}
                          </FieldError>
                        )}
                      </Field>

                      <Field>
                        <Label htmlFor="order-references">{t('order.form.references')}</Label>
                        <Textarea
                          $isDark={isDark}
                          id="order-references"
                          name="references"
                          placeholder={t('order.form.referencesPlaceholder')}
                          value={form.references}
                          onChange={handleChange}
                          style={{ minHeight: '80px' }}
                        />
                      </Field>

                      <Field>
                        <Label>{t('order.form.attachments')}</Label>
                        <FieldHint>{t('order.form.attachmentsHint')}</FieldHint>
                        <FileInputWrapper
                          $isDark={isDark}
                          $hasError={fileSizeError}
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <MdAttachFile size={20} style={{ flexShrink: 0, opacity: 0.6 }} />
                          <FileCount $hasError={fileSizeError}>
                            {fileSizeError
                              ? t('order.form.attachmentsTooBig')
                              : files.length === 0
                                ? t('order.form.attachmentsCount_zero')
                                : files.length === 1
                                  ? t('order.form.attachmentsCount_one')
                                  : t('order.form.attachmentsCount_few', { count: files.length })}
                          </FileCount>
                          <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept={ACCEPTED_TYPES}
                            onChange={handleFiles}
                          />
                        </FileInputWrapper>
                      </Field>

                      <Field>
                        <CheckboxRow>
                          <CheckboxInput
                            id="order-rodo-consent"
                            type="checkbox"
                            checked={rodoConsent}
                            onChange={(event) => setRodoConsent(event.target.checked)}
                            required
                          />
                          <CheckboxText>
                            <label htmlFor="order-rodo-consent">
                              {t('order.form.rodoConsentBefore')}
                            </label>
                            <InlineLinkButton
                              type="button"
                              onClick={() => setPrivacyOpen(true)}
                            >
                              {t('order.form.rodoConsentLink')}
                            </InlineLinkButton>
                            <label htmlFor="order-rodo-consent">
                              {t('order.form.rodoConsentAfter')}
                            </label>
                          </CheckboxText>
                        </CheckboxRow>
                        {!rodoConsent && touched.has('hasDomain') && (
                          <FieldError initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            {t('order.form.rodoRequired')}
                          </FieldError>
                        )}
                      </Field>

                      <FormNav>
                        <Button type="button" size="medium" variant="outline" onClick={() => goBack('details')}>
                          <MdArrowBack style={{ marginRight: '0.4rem', verticalAlign: 'middle' }} />
                          {t('order.form.back')}
                        </Button>
                        <Button type="submit" size="large" disabled={!isExtrasValid}>
                          {t('order.form.generate')}
                          <MdChevronRight
                            style={{ marginLeft: '0.25rem', verticalAlign: 'middle' }}
                          />
                        </Button>
                      </FormNav>
                    </form>
                  </motion.div>
                )}

                {step === 'summary' && (
                  <motion.div
                    key="summary"
                    variants={!reducedMotion ? slideVariants : undefined}
                    custom={slideDir}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    <SummaryTitle>{t('order.summary.title')}</SummaryTitle>
                    <SummarySubtitle>{t('order.summary.subtitle')}</SummarySubtitle>

                    <IdBox $isDark={isDark} $copied={copied} onClick={handleCopyId} type="button">
                      <div>
                        <IdLabel>{t('order.summary.idLabel')}</IdLabel>
                        <IdValue>{orderId}</IdValue>
                      </div>
                      <IdCopyHint>
                        {copied ? <MdCheck color="currentColor" /> : <MdContentCopy color="currentColor" />}
                      </IdCopyHint>
                    </IdBox>

                    <DownloadRow>
                      <Button
                        size="large"
                        onClick={handleDownloadZip}
                        style={{ width: '100%' }}
                      >
                        <MdDownload style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                        {t('order.summary.downloadZip')}
                      </Button>
                      {zipFailed && <FieldError role="alert">{t('order.summary.downloadError')}</FieldError>}
                    </DownloadRow>

                    <ActionGrid>
                      <Button size="medium" onClick={handleOpenMailClient}>
                        <MdEmail style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                        {t('order.summary.sendEmail')}
                      </Button>
                      <Button
                        size="medium"
                        variant="outline"
                        onClick={() => setManualOpen((v) => !v)}
                      >
                        {t('order.summary.manual')}
                        <MdChevronRight
                          style={{
                            marginLeft: '0.25rem',
                            verticalAlign: 'middle',
                            transform: manualOpen ? 'rotate(90deg)' : 'none',
                            transition: 'transform 0.2s',
                          }}
                        />
                      </Button>
                    </ActionGrid>

                    <AnimatePresence>
                      {manualOpen && (
                        <ManualSection
                          $isDark={isDark}
                          key="manual"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          style={{ overflow: 'hidden' }}
                        >
                          <ManualTitle>{t('order.summary.manualTitle')}</ManualTitle>
                          <ManualRow>
                            <ManualRowLabel>{t('order.summary.manualTo')}</ManualRowLabel>
                            <ManualRowValue>{socialConfig.email.address}</ManualRowValue>
                          </ManualRow>
                          <ManualRow>
                            <ManualRowLabel>{t('order.summary.manualSubject')}</ManualRowLabel>
                            <ManualRowValue>
                              {t('order.summary.mailSubject', { id: orderId })}
                            </ManualRowValue>
                          </ManualRow>
                          <ManualRow>
                            <ManualRowLabel>{t('order.summary.manualAttach')}</ManualRowLabel>
                            <ManualRowValue>{orderArchiveName}</ManualRowValue>
                          </ManualRow>
                        </ManualSection>
                      )}
                    </AnimatePresence>

                    <BackRow>
                      <Button size="medium" variant="outline" onClick={handleBack}>
                        <MdArrowBack style={{ marginRight: '0.4rem', verticalAlign: 'middle' }} />
                        {t('order.summary.back')}
                      </Button>
                    </BackRow>
                  </motion.div>
                )}
              </AnimatePresence>
              </ModalContainer>
            </FocusTrap>
          </ModalBackdrop>
        )}
      </AnimatePresence>

      {/* ── Confirm dialog ── */}
      <AnimatePresence>
        {confirmAction && (
          <ConfirmBackdrop
            key="confirm-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.15 } }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            onClick={handleConfirmNo}
          >
            <FocusTrap
              focusTrapOptions={{
                initialFocus: () => confirmBoxRef.current?.querySelector('button') ?? false,
                returnFocusOnDeactivate: true,
                escapeDeactivates: false,
                allowOutsideClick: true,
              }}
            >
              <ConfirmBox
                ref={confirmBoxRef}
                $isDark={isDark}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1, transition: { duration: 0.2, ease: 'easeOut' } }}
                exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.15 } }}
                onClick={(e) => e.stopPropagation()}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby={CONFIRM_MESSAGE_ID}
                aria-describedby={confirmAction === 'close' ? CONFIRM_HINT_ID : undefined}
              >
                <ConfirmIcon aria-hidden="true">
                  <MdWarningAmber />
                </ConfirmIcon>
                <ConfirmMessage id={CONFIRM_MESSAGE_ID}>
                  {confirmAction === 'close'
                    ? t('order.modal.confirmClose')
                    : t('order.modal.confirmClear')}
                </ConfirmMessage>
                {confirmAction === 'close' && (
                  <ConfirmHint id={CONFIRM_HINT_ID}>
                    {t('order.modal.confirmCloseHint')}
                  </ConfirmHint>
                )}
                <ConfirmActions>
                  <Button size="medium" variant="outline" onClick={handleConfirmNo}>
                    {t('order.modal.confirmNo')}
                  </Button>
                  <Button size="medium" onClick={handleConfirmYes}>
                    {confirmAction === 'close'
                      ? t('order.modal.confirmYesClose')
                      : t('order.modal.confirmYesClear')}
                  </Button>
                </ConfirmActions>
              </ConfirmBox>
            </FocusTrap>
          </ConfirmBackdrop>
        )}
      </AnimatePresence>

      <PrivacyPolicyModal isOpen={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </Section>
  );
};
