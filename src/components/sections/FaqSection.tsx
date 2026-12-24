import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Section } from '@/components/layout/Section';
import { isRecord } from '@/utils/translationValues';

/** Questions as a ruled list; one answer open at a time. */

const FaqList = styled.div`
  max-width: 52rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const FaqItem = styled.div`
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const QuestionButton = styled.button`
  width: 100%;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1.5rem;
  padding: 1.05rem 0;
  background: none;
  border: none;
  text-align: left;
  font-size: 1.07rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};

  &:hover {
    color: ${({ theme }) => theme.colors.link};
  }
`;

const Sign = styled.span<{ $isOpen: boolean }>`
  position: relative;
  flex: none;
  width: 14px;
  height: 14px;
  transform: translateY(1px);

  &::before,
  &::after {
    content: '';
    position: absolute;
    left: 0;
    top: 6px;
    width: 14px;
    height: 2px;
    background: currentColor;
    transition: transform ${({ theme }) => theme.transitions.default};
  }

  &::after {
    transform: rotate(${({ $isOpen }) => ($isOpen ? '0deg' : '90deg')});
  }
`;

const AnswerWrapper = styled(motion.div)`
  overflow: hidden;
`;

const AnswerContent = styled.p`
  padding: 0 2.5rem 1.3rem 0;
  max-width: 64ch;
  color: ${({ theme }) => theme.colors.textSecondary};
  line-height: 1.65;
  white-space: pre-line;
`;

export const FaqSection: React.FC = () => {
  const { t } = useTranslation();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const rawQuestions = t('faq.questions', { returnObjects: true }) as unknown;
  const questions = Array.isArray(rawQuestions)
    ? rawQuestions.filter((item): item is { question: string; answer: string } =>
        isRecord(item) && typeof item.question === 'string' && typeof item.answer === 'string')
    : [];

  return (
    <Section id="faq" title={t('faq.title')}>
      <FaqList>
        {questions.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <FaqItem key={faq.question}>
              <QuestionButton
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : index)}
                aria-expanded={isOpen}
                aria-controls={`faq-answer-${index}`}
                id={`faq-question-${index}`}
              >
                {faq.question}
                <Sign $isOpen={isOpen} aria-hidden="true" />
              </QuestionButton>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <AnswerWrapper
                    id={`faq-answer-${index}`}
                    role="region"
                    aria-labelledby={`faq-question-${index}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                  >
                    <AnswerContent>{faq.answer}</AnswerContent>
                  </AnswerWrapper>
                )}
              </AnimatePresence>
            </FaqItem>
          );
        })}
      </FaqList>
    </Section>
  );
};
