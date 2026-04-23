import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('renders the main navigation', () => {
    render(<App />);
    expect(screen.getAllByText(/travel easy/i).length).toBeGreaterThan(0);
  });
});
