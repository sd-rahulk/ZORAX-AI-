// Keep optional discussion notes local until the visitor chooses to email them.
const context = new URLSearchParams(location.hash.slice(1)).get('context')?.slice(0, 300);
if (context) {
  const email = document.getElementById('email');
  const body = 'Hi Elodie,\r\n\r\nI’d like to discuss: ' + context;
  email.href += '?subject=Mortgage%20workflow%20review&body=' + encodeURIComponent(body);
}
