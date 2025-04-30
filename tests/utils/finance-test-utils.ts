import { render, RenderOptions } from '@testing-library/react';
import { ReactElement } from 'react';

// Mock Next.js router
jest.mock('next/router', () => require('next-router-mock'));

// This file provides utility functions for testing finance modules components
const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) => {
  return render(ui, {
    ...options,
  });
};

export * from '@testing-library/react';
export { customRender as render };
