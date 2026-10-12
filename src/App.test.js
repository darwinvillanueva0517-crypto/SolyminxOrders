import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./firebase', () => ({ db: {}, auth: {}, googleProvider: {} }));
jest.mock('firebase/firestore', () => ({
  collection: jest.fn(), query: jest.fn(), doc: jest.fn(), where: jest.fn(), orderBy: jest.fn(),
  onSnapshot: () => () => {}
}));

test('renders Solyminx app header', () => {
  window.scrollTo = jest.fn();
  render(<App />);
  const brandElements = screen.getAllByText(/Solyminx/i);
  expect(brandElements.length).toBeGreaterThan(0);
});

