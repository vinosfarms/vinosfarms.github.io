(() => {
  document.getElementById('year').textContent = new Date().getFullYear();
  const form = document.getElementById('order-form');
  const fields = form.elements;
  const status = form.querySelector('output');
  const office = document.querySelector('#inquiry a[href^="mailto:"]').href;

  const chat = document.querySelector('.chat');
  const filters = document.querySelector('.filters');
  filters.hidden = false;
  filters.addEventListener('click', event => {
    const index = [...filters.children].indexOf(event.target);
    if (index < 0) return;
    for (const button of filters.children) button.setAttribute('aria-pressed', String(button === event.target));
    for (const card of document.querySelectorAll('[data-group]')) {
      card.hidden = index !== 0 && index !== Number(card.dataset.group);
    }
  });
  for (const link of document.querySelectorAll('[data-product]')) {
    link.addEventListener('click', () => {
      fields.product.selectedIndex = Number(link.dataset.product);
      fields.product.dispatchEvent(new Event('input', {bubbles:true}));
    });
  }

  function syncFields() {
    const delivery = fields.method.selectedIndex === 1;
    fields.area.disabled = !delivery;
    fields.area.required = delivery;
    fields.area.parentElement.hidden = !delivery;
    fields.notes.required = fields.product.value === 'Bulk supply';
    document.getElementById('note-label').textContent = fields.notes.required
      ? 'Bulk supply details (product, unit and frequency)'
      : 'Additional details (optional)';
  }
  form.addEventListener('input', event => {
    event.target.setCustomValidity('');
    fields.notes.setCustomValidity('');
    status.textContent = '';
    syncFields();
  });
  window.addEventListener('pageshow', syncFields);
  syncFields();
  form.hidden = false;

  form.addEventListener('submit', event => {
    event.preventDefault();
    for (const field of [fields.customer, fields.area, fields.notes]) {
      if (field.required && !field.value.trim()) {
        field.setCustomValidity('Please enter a value.');
        field.reportValidity();
        return;
      }
    }
    const phone = fields.phone.value.trim();
    const digits = phone.replace(/\D/g, '');
    if (!/^\+?[\d ().-]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
      fields.phone.setCustomValidity('Enter a phone number with 7 to 15 digits.');
      fields.phone.reportValidity();
      return;
    }
    const lines = [
      'Hello Vinos Farms,', '',
      'Please confirm availability and pricing for this inquiry.',
      'Product: ' + fields.product.value,
      'Quantity: ' + fields.quantity.valueAsNumber,
      'Arrangement: ' + fields.method.value
    ];
    if (!fields.area.disabled) lines.push('Delivery area: ' + fields.area.value.trim());
    if (fields.notes.value.trim()) lines.push('Details: ' + fields.notes.value.trim());
    lines.push('', 'Name: ' + fields.customer.value.trim(), 'Phone: ' + phone);
    const message = lines.join('\r\n');
    const subject = 'Vinos Farms inquiry: ' + fields.product.value;
    // Only an explicit submit opens an app. No customer details are stored.
    if (event.submitter?.value === 'whatsapp') {
      const url = new URL(chat.href);
      url.searchParams.set('text', message);
      status.textContent = 'Press Send in WhatsApp to complete your enquiry. You can also copy the message below.\n\n' + message;
      window.open(url.href, '_blank', 'noopener,noreferrer');
      return;
    }
    status.textContent = 'If your email app did not open, copy this message and email the farm office.\n\n' + message;
    location.href = office + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message);
  });
})();
