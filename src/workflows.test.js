import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { OrderForm, InventorySection, OrderDetailModal, PaymentModal, ConfirmModal, AdminSection, CardMessagesModal } from './App';
import JSZip from 'jszip';

jest.mock('./firebase', () => ({ db: {}, auth: {}, googleProvider: {} }));
const mockUpdateDoc = jest.fn(() => Promise.resolve());
jest.mock('firebase/firestore', () => ({
  collection: jest.fn(), query: jest.fn(), doc: (...args) => args, where: jest.fn(), orderBy: jest.fn(),
  updateDoc: (...args) => mockUpdateDoc(...args),
  onSnapshot: () => () => {}
}));

beforeEach(() => localStorage.clear());

test('payment modal resets custom amount on reopen and when switching orders', () => {
  const props = { onClose: jest.fn(), updateOrder: jest.fn(), triggerToast: jest.fn() };
  const order = { id: 'qa-one', customer: 'QA', total: 600, balance: 400 };
  const { rerender } = render(<PaymentModal {...props} order={order} />);
  fireEvent.click(screen.getByRole('button', { name: /Custom Amount/ }));
  fireEvent.change(screen.getByPlaceholderText('Max ₱400.00'), { target: { value: '200' } });
  rerender(<PaymentModal {...props} order={null} />);
  rerender(<PaymentModal {...props} order={order} />);
  expect(screen.getByRole('button', { name: /Custom Amount/ })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Custom Amount/ }));
  expect(screen.getByPlaceholderText('Max ₱400.00')).toHaveValue(null);
  fireEvent.change(screen.getByPlaceholderText('Max ₱400.00'), { target: { value: '100' } });
  rerender(<PaymentModal {...props} order={{ ...order, id: 'qa-two' }} />);
  expect(screen.getByRole('button', { name: /Custom Amount/ })).toBeInTheDocument();
});
const deferred = () => {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
};
const field = label => screen.getByText(label, { selector: 'label', exact: true }).closest('.input-group').querySelector('input, textarea');
const formProps = overrides => ({ onAdd: jest.fn().mockResolvedValue('saved-order'), onUpdate: jest.fn().mockResolvedValue(),
  orders: [], setActiveTab: jest.fn(), setEditingOrder: jest.fn(), setFullscreenImage: jest.fn(),
  triggerToast: jest.fn(), setGlobalUploadProgress: jest.fn(), setGlobalUploadLabel: jest.fn(), ...overrides });

test('order form keeps input while saving; only clears after acknowledgment; duplicate submits are ignored', async () => {
  const save = deferred();
  const props = formProps({ onAdd: jest.fn(() => save.promise) });
  const { container } = render(<OrderForm {...props} />);
  fireEvent.change(field('Name'), { target: { value: 'Customer' } });
  fireEvent.change(field('Total Price including Delivery (₱)'), { target: { value: '1100' } });
  fireEvent.submit(container.querySelector('form'));
  fireEvent.submit(container.querySelector('form'));
  expect(props.onAdd).toHaveBeenCalledTimes(1);
  expect(field('Name')).toHaveValue('Customer');
  expect(screen.getByRole('button', { name: /Saving Order/ })).toBeDisabled();
  expect(props.setActiveTab).not.toHaveBeenCalled();
  await act(async () => save.resolve('saved-order'));
  expect(field('Name')).toHaveValue('');
  expect(props.triggerToast).toHaveBeenCalledWith('✅ Order saved successfully!');
});

test('failed order save keeps input and allows retry', async () => {
  const props = formProps({ onAdd: jest.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce('saved') });
  const { container } = render(<OrderForm {...props} />);
  fireEvent.change(field('Name'), { target: { value: 'Keep this customer' } });
  fireEvent.submit(container.querySelector('form'));
  expect(await screen.findByRole('alert')).toHaveTextContent('Order not saved');
  expect(field('Name')).toHaveValue('Keep this customer');
  expect(props.setActiveTab).not.toHaveBeenCalled();
  fireEvent.submit(container.querySelector('form'));
  await waitFor(() => expect(props.onAdd).toHaveBeenCalledTimes(2));
  await waitFor(() => expect(field('Name')).toHaveValue(''));
});

test('delivery fee edits update grand total and balance', () => {
  render(<OrderForm {...formProps()} />);
  fireEvent.change(field('Total Price including Delivery (₱)'), { target: { value: '1000' } });
  fireEvent.change(field('Delivery Fee (₱) (Optional)'), { target: { value: '100' } });
  expect(field('Total Price including Delivery (₱)')).toHaveValue(1100);
  expect(field('Remaining Balance (₱)')).toHaveValue(550);
  fireEvent.change(field('Delivery Fee (₱) (Optional)'), { target: { value: '150' } });
  expect(field('Total Price including Delivery (₱)')).toHaveValue(1150);
});

test('editing an existing partial payment does not reset received amount to 50 percent', () => {
  render(<OrderForm {...formProps({ editingOrder: { id: 'existing', total: 1100, balance: 900, payment: 'Downpayment', items: [] } })} />);
  expect(field('Amount Received / Downpayment (₱)')).toHaveValue(200);
  expect(field('Remaining Balance (₱)')).toHaveValue(900);
});

test('invalid received amount is rejected before any save', async () => {
  const props = formProps();
  const { container } = render(<OrderForm {...props} />);
  fireEvent.change(field('Total Price including Delivery (₱)'), { target: { value: '1000' } });
  fireEvent.change(field('Amount Received / Downpayment (₱)'), { target: { value: '1100' } });
  fireEvent.submit(container.querySelector('form'));
  expect(await screen.findByRole('alert')).toHaveTextContent('Amount received');
  expect(props.onAdd).not.toHaveBeenCalled();
});

const shoppingItems = [{ id: 'flowers', name: 'Flowers', qty: '1 bunch', category: 'Flowers', checked: true }];
const openExpense = () => {
  fireEvent.click(screen.getByRole('button', { name: /Add to Expenses/ }));
  fireEvent.change(screen.getByPlaceholderText(/Total Spent/), { target: { value: '500' } });
};

test('inventory clears only after a successful expense save and sends amount/description', async () => {
  localStorage.setItem('solyminx_inventory', JSON.stringify(shoppingItems));
  const save = deferred();
  const addExpense = jest.fn(() => save.promise);
  const toast = jest.fn();
  render(<InventorySection addExpense={addExpense} triggerToast={toast} />);
  openExpense();
  fireEvent.click(screen.getByRole('button', { name: /Save to Expenses/ }));
  expect(addExpense).toHaveBeenCalledWith(500, 'Flower Market: Flowers');
  expect(JSON.parse(localStorage.getItem('solyminx_inventory'))).toHaveLength(1);
  expect(toast).not.toHaveBeenCalled();
  await act(async () => save.resolve('expense-1'));
  expect(JSON.parse(localStorage.getItem('solyminx_inventory'))).toEqual([]);
  expect(toast).toHaveBeenCalledWith(expect.stringContaining('Saved ₱500'));
});

test('failed expense save preserves checklist and amount and does not show success', async () => {
  localStorage.setItem('solyminx_inventory', JSON.stringify(shoppingItems));
  const toast = jest.fn();
  render(<InventorySection addExpense={jest.fn().mockRejectedValue(new Error('offline'))} triggerToast={toast} />);
  openExpense();
  fireEvent.click(screen.getByRole('button', { name: /Save to Expenses/ }));
  await waitFor(() => expect(toast).toHaveBeenCalledWith(expect.stringContaining('not saved')));
  expect(screen.getByPlaceholderText(/Total Spent/)).toHaveValue(500);
  expect(JSON.parse(localStorage.getItem('solyminx_inventory'))).toEqual(shoppingItems);
});

test('a checklist-storage failure retries cleanup without recording the expense twice', async () => {
  localStorage.setItem('solyminx_inventory', JSON.stringify(shoppingItems));
  const addExpense = jest.fn().mockResolvedValue('expense-1');
  const toast = jest.fn();
  render(<InventorySection addExpense={addExpense} triggerToast={toast} />);
  openExpense();
  const storageWrite = jest.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => { throw new Error('storage full'); });
  fireEvent.click(screen.getByRole('button', { name: /Save to Expenses/ }));
  await waitFor(() => expect(toast).toHaveBeenCalledWith(expect.stringContaining('Expense saved, but checklist')));
  storageWrite.mockRestore();
  fireEvent.click(screen.getByRole('button', { name: /Save to Expenses/ }));
  await waitFor(() => expect(JSON.parse(localStorage.getItem('solyminx_inventory'))).toEqual([]));
  expect(addExpense).toHaveBeenCalledTimes(1);
});

test('thermal receipt uses correct subtotal, total, and payment in both visible/export copies', () => {
  const { container } = render(<OrderDetailModal order={{ customer: 'Customer', items: [{ name: 'Bouquet', price: 1000 }],
    total: 1100, deliveryFee: 100, balance: 550, payment: 'Downpayment' }} viewPreference="noob" />);
  const totals = container.querySelectorAll('.receipt-total-section');
  expect(totals.length).toBeGreaterThan(0);
  totals.forEach(section => {
    expect(within(section).getByText('₱1000.00')).toBeInTheDocument();
    expect(within(section).getByText('₱1100.00')).toBeInTheDocument();
    expect(within(section).queryByText('₱1200.00')).not.toBeInTheDocument();
  });
});

test('payment success waits for persistence and failures leave the modal open', async () => {
  const save = deferred();
  const onClose = jest.fn();
  const toast = jest.fn();
  render(<PaymentModal order={{ id: 'order-1', customer: 'Customer', total: 1100, balance: 550, payment: 'Downpayment' }}
    updateOrder={jest.fn(() => save.promise)} onClose={onClose} triggerToast={toast} />);
  fireEvent.click(screen.getByRole('button', { name: /Fully Paid/ }));
  expect(onClose).not.toHaveBeenCalled();
  expect(toast).not.toHaveBeenCalled();
  await act(async () => save.reject(new Error('offline')));
  expect(screen.getByRole('alert')).toHaveTextContent('offline');
  expect(onClose).not.toHaveBeenCalled();
});

test('successful full payment closes only after acknowledgment and updates received amount', async () => {
  const save = deferred();
  const onClose = jest.fn();
  const updateOrder = jest.fn(() => save.promise);
  const toast = jest.fn();
  render(<PaymentModal order={{ id: 'order-1', customer: 'Customer', total: 1100, balance: 550, payment: 'Downpayment' }}
    updateOrder={updateOrder} onClose={onClose} triggerToast={toast} />);
  fireEvent.click(screen.getByRole('button', { name: /Fully Paid/ }));
  expect(updateOrder).toHaveBeenCalledWith('order-1', expect.objectContaining({ balance: 0, amountReceived: 1100 }));
  expect(onClose).not.toHaveBeenCalled();
  await act(async () => save.resolve());
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(toast).toHaveBeenCalledWith('✅ Fully Paid!');
});

test('confirmation keeps failed operations visible instead of closing as if successful', async () => {
  const onClose = jest.fn();
  render(<ConfirmModal config={{ title: 'Update order', message: 'Confirm?', onConfirm: jest.fn().mockRejectedValue(new Error('offline')) }} onClose={onClose} />);
  fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('offline');
  expect(onClose).not.toHaveBeenCalled();
});

test('admin feedback download exports all reports and available images into a zip', async () => {
  const originalFetch = global.fetch;
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;
  let generatedBlob = null;
  const triggerToast = jest.fn();

  global.fetch = jest.fn()
    .mockResolvedValueOnce({ ok: true, blob: async () => new Blob(['img-bytes'], { type: 'image/png' }) })
    .mockResolvedValueOnce({ ok: false, status: 404 });
  URL.createObjectURL = jest.fn((blob) => {
    generatedBlob = blob;
    return 'blob:test-zip';
  });
  URL.revokeObjectURL = jest.fn();
  const clickSpy = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

  const feedback = [
    { id: 'f1', status: 'pending', userName: 'Ana', userEmail: 'ana@example.com', text: 'Broken button', createdAt: '2026-12-17T10:00:00Z', imageUrl: 'https://example.com/a.png' },
    { id: 'f2', status: 'pending', userName: 'Ben', userEmail: 'ben@example.com', text: 'Missing image', createdAt: '2026-12-17T11:00:00Z', imageUrl: 'https://example.com/missing.jpg' },
    { id: 'f3', status: 'resolved', userName: 'Cara', userEmail: 'cara@example.com', text: 'Old resolved report', createdAt: '2026-12-16T11:00:00Z', imageUrl: 'https://example.com/old.jpg' }
  ];

  try {
    render(<AdminSection feedback={feedback} deleteFeedback={jest.fn()} triggerConfirm={jest.fn()} triggerToast={triggerToast} />);
    fireEvent.click(screen.getByRole('button', { name: /Download pending \(2\)/i }));
    await waitFor(() => expect(URL.createObjectURL).toHaveBeenCalledTimes(1));

    const zip = await JSZip.loadAsync(generatedBlob);
    expect(Object.keys(zip.files)).toEqual(expect.arrayContaining([
      'feedback-reports.csv',
      'feedback-reports.json',
      'README.txt',
      'attachment-download-errors.txt',
      'attachments/001-2026-12-17-Ana.png'
    ]));
    const exportedJson = JSON.parse(await zip.file('feedback-reports.json').async('string'));
    expect(exportedJson.totalReports).toBe(2);
    expect(exportedJson.reports.map(r => r.id)).toEqual(['f1', 'f2']);
    expect(triggerToast).toHaveBeenCalledWith('Pending reports downloaded. 1 image(s) could not be retrieved.');
  } finally {
    global.fetch = originalFetch;
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    clickSpy.mockRestore();
  }
});

test('admin resolve all targets all pending reports regardless of search filter', async () => {
  mockUpdateDoc.mockClear();
  let confirmConfig = null;
  const triggerToast = jest.fn();
  const feedback = [
    { id: 'f1', status: 'pending', userName: 'Ana', userEmail: 'ana@example.com', text: 'Alpha issue' },
    { id: 'f2', status: 'pending', userName: 'Ben', userEmail: 'ben@example.com', text: 'Beta issue' },
    { id: 'f3', status: 'resolved', userName: 'Cara', userEmail: 'cara@example.com', text: 'Done' }
  ];

  render(
    <AdminSection
      feedback={feedback}
      deleteFeedback={jest.fn()}
      triggerConfirm={(cfg) => { confirmConfig = cfg; }}
      triggerToast={triggerToast}
    />
  );

  fireEvent.change(screen.getByPlaceholderText(/Search feedback/i), { target: { value: 'Alpha' } });
  const resolveBtn = screen.getByRole('button', { name: /Resolve all \(2\)/i });
  fireEvent.click(resolveBtn);

  expect(confirmConfig).not.toBeNull();
  expect(confirmConfig.message).toContain('2 pending reports');
  await act(async () => { await confirmConfig.onConfirm(); });

  expect(mockUpdateDoc).toHaveBeenCalledTimes(2);
  expect(mockUpdateDoc).toHaveBeenCalledWith([{}, 'feedback', 'f1'], { status: 'resolved' });
  expect(mockUpdateDoc).toHaveBeenCalledWith([{}, 'feedback', 'f2'], { status: 'resolved' });
  expect(triggerToast).toHaveBeenCalledWith('2 reports resolved! ✓');
});

test('order details modal renders separate copy buttons for receiver and customer numbers', async () => {
  const originalClipboard = navigator.clipboard;
  const writeText = jest.fn().mockResolvedValue();
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText }
  });
  const triggerToast = jest.fn();

  try {
    render(
      <OrderDetailModal
        order={{
          id: 'order-copy-1',
          customer: 'Maria',
          contact: '09171234567 (Receiver) / 09987654321 (Customer)',
          area: '123 Rose St.',
          landmark: 'https://maps.app.goo.gl/wKBarPZo8TxsWqRg8',
          deliveryMethod: 'Lalamove',
          deliveryDate: '2026-12-18',
          total: 1000,
          balance: 0,
          payment: 'Fully Paid',
          items: []
        }}
        viewPreference="classic"
        onClose={jest.fn()}
        triggerToast={triggerToast}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Copy Receiver/i }));
    expect(writeText).toHaveBeenCalledWith('09171234567');
    expect(triggerToast).toHaveBeenCalledWith('Receiver number copied! 📋');

    fireEvent.click(screen.getByRole('button', { name: /Copy Customer/i }));
    expect(writeText).toHaveBeenCalledWith('09987654321');
    expect(triggerToast).toHaveBeenCalledWith('Customer number copied! 📋');

    fireEvent.click(screen.getByTitle('Copy Landmark'));
    expect(writeText).toHaveBeenCalledWith('https://maps.app.goo.gl/wKBarPZo8TxsWqRg8');

    fireEvent.click(screen.getByRole('button', { name: /1\. 📍 Maps Link/i }));
    expect(writeText).toHaveBeenCalledWith('https://maps.app.goo.gl/wKBarPZo8TxsWqRg8');
    expect(screen.getByRole('button', { name: /1\. 📍 Maps Link/i })).toHaveClass('copied');

    fireEvent.click(screen.getByRole('button', { name: /4\. 📞 Phone/i }));
    expect(writeText).toHaveBeenCalledWith('09171234567');

    fireEvent.click(screen.getByRole('button', { name: /Copy Ready \/ Balance Msg/i }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('Hi Maria!'));
    expect(triggerToast).toHaveBeenCalledWith('Ready / Balance message copied! 💬');
  } finally {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: originalClipboard
    });
  }
});

test('card messages modal lists dedications, persists check-offs, and supports copy all', async () => {
  const originalClipboard = navigator.clipboard;
  const writeText = jest.fn().mockResolvedValue();
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText }
  });
  const triggerToast = jest.fn();
  const orders = [
    { id: 'ord-1', status: 'Incoming', customer: 'Ana', preferredTime: '10:00', message: 'Happy Valentine’s!', items: [{ name: 'Nami Bouquet' }] },
    { id: 'ord-2', status: 'Preparing', customer: 'Ben', preferredTime: '14:00', message: 'Miss you!', items: [{ name: 'Mochi Bouquet' }] }
  ];

  try {
    render(
      <CardMessagesModal
        isOpen={true}
        onClose={jest.fn()}
        dateLabel="Feb 14, 2026"
        storageKey="test_card_checks_2026_02_14"
        orders={orders}
        triggerToast={triggerToast}
      />
    );

    expect(screen.getByText(/0\/2 written/i)).toBeInTheDocument();

    // Clicking the customer name or quote must NOT check the card off
    fireEvent.click(screen.getByText(/#1 Ana/i));
    expect(screen.getByText(/0\/2 written/i)).toBeInTheDocument();

    // Clicking the checkbox moves it to the separate Done / Printed section
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    expect(screen.getByText(/1\/2 written/i)).toBeInTheDocument();
    expect(screen.getByText(/To Print \/ Write \(1\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Done \/ Printed \(1\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /To Write \(1\)/i }));
    expect(screen.queryByText(/Happy Valentine’s!/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Miss you!/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Copy All/i }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('1. Ana'));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('2. Ben'));
    expect(triggerToast).toHaveBeenCalledWith('Copied 2 card messages! 📋');
  } finally {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: originalClipboard
    });
  }
});

test('card messages modal switches between today, tomorrow, all upcoming, and picked dates', () => {
  const today = new Date();
  const fmt = (offset) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const allOrders = [
    { id: 't1', status: 'Incoming', customer: 'TodayUser', deliveryDate: fmt(0), message: 'Msg Today', items: [] },
    { id: 'tm1', status: 'Incoming', customer: 'TomorrowUser', deliveryDate: fmt(1), message: 'Msg Tomorrow', items: [] },
    { id: 'up1', status: 'Incoming', customer: 'FutureUser', deliveryDate: fmt(5), message: 'Msg Future', items: [] }
  ];

  render(
    <CardMessagesModal
      isOpen={true}
      onClose={jest.fn()}
      dateLabel="Today"
      storageKey="test_scope_checks"
      allOrders={allOrders}
      triggerToast={jest.fn()}
    />
  );

  expect(screen.getByText(/Msg Today/i)).toBeInTheDocument();
  expect(screen.queryByText(/Msg Tomorrow/i)).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Tomorrow' }));
  expect(screen.getByText(/Msg Tomorrow/i)).toBeInTheDocument();
  expect(screen.queryByText(/Msg Today/i)).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'All Upcoming' }));
  expect(screen.getByText(/Msg Today/i)).toBeInTheDocument();
  expect(screen.getByText(/Msg Tomorrow/i)).toBeInTheDocument();
  expect(screen.getByText(/Msg Future/i)).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText('Pick card messages date'), { target: { value: fmt(5) } });
  expect(screen.getByText(/Msg Future/i)).toBeInTheDocument();
  expect(screen.queryByText(/Msg Tomorrow/i)).not.toBeInTheDocument();
});
