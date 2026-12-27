const form = document.getElementById('brief');
const fields = form.elements;
const preset = new URLSearchParams(location.hash.slice(1));
const goal = preset.get('goal');
if (/^[0-4]$/.test(goal)) {
  fields.goal.selectedIndex = Number(goal);
  fields.context.value = (preset.get('context') || '').slice(0, fields.context.maxLength);
}

fields.context.addEventListener('input', () => fields.context.setCustomValidity(''));
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!fields.context.value.trim()) {
    fields.context.setCustomValidity('Please enter a message.');
    fields.context.reportValidity();
    return;
  }
  const subject = 'Zorax AI enquiry: ' + fields.goal.value;
  const body = [
    'Hi Elodie,',
    '',
    fields.context.value.trim(),
    '',
    fields.person.value.trim(),
    fields.email.value
  ].join('\r\n');

  if (event.submitter?.value === 'download') {
    const file = new Blob([subject, '\r\n\r\n', body, '\r\n\r\nContact: elodie@zoraxai.com'], {
      type: 'text/plain;charset=utf-8'
    });
    const link = document.createElement('a');
    link.download = 'zorax-project-brief.txt';
    link.href = URL.createObjectURL(file);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    return;
  }
  location.href = 'mailto:elodie@zoraxai.com?subject=' + encodeURIComponent(subject)
    + '&body=' + encodeURIComponent(body);
});

form.querySelectorAll('button').forEach(button => { button.disabled = false; });
