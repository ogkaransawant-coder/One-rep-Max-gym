const get = id => document.getElementById(id);
const menu = document.querySelector('.menu');
function toggleNav(open) {
  get('nav').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.onclick = () => toggleNav(!get('nav').classList.contains('open'));
get('nav').onclick = () => toggleNav(false);

const paths = [
  ['Lift heavier', 'Focus on the squat, bench press and deadlift. Track your working sets and use your estimated one-rep max to compare progress across sessions.', 'Bring your latest set of each lift to the gym and ask for a form check.'],
  ['Build muscle', 'Combine compound lifts with dumbbell and machine exercises. Track reps for each movement so you can see when a weight starts feeling easier.', 'Choose the muscle groups you want to prioritise and discuss your weekly schedule with a coach.'],
  ['Get one-on-one support', 'Work through your goals with a coach, practise unfamiliar movements and get feedback as you lift.', 'Bring a short list of your goals, training experience and available days to the front desk.']
];
const dialog = document.querySelector('dialog');
const cards = [...document.querySelectorAll('.card')];
const content = get('content');
function show(title) {
  get('title').textContent = title;
  content.replaceChildren();
  if (!dialog.open) dialog.showModal();
}
function addButton(label, action) {
  const button = document.createElement('button');
  button.textContent = label;
  button.onclick = action;
  content.append(button);
}
function program(index) {
  show(cards[index].textContent);
  for (const text of paths[index].slice(1)) {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    content.append(paragraph);
  }
  addButton('Enquire about this program', () => {
    dialog.close();
    const message = get('enquiry').elements.message;
    if (!message.value) message.value = 'I’d like to know more about ' + cards[index].textContent.toLowerCase() + '.';
    location.hash = 'contact';
  });
  addButton('Compare goals', finder);
}
function finder() {
  toggleNav(false);
  show('What’s your goal?');
  paths.forEach(([goal], index) => addButton(goal, () => program(index)));
}
cards.forEach((card, index) => card.onclick = () => program(index));
document.querySelectorAll('[data-start]').forEach(button => button.onclick = finder);
get('close').onclick = () => dialog.close();

function calculate() {
  const weight = get('weight').valueAsNumber;
  const reps = get('reps').valueAsNumber;
  const result = reps === 1 ? weight : weight * (1 + reps / 30);
  document.querySelector('output').textContent = get('calc').checkValidity()
    ? 'Estimated 1RM · ' + Number(result.toFixed(2)) + ' ' + get('unit').value
    : 'Enter a positive weight and 1–10 whole reps.';
}
get('calc').oninput = calculate;
get('calc').onsubmit = event => event.preventDefault();
calculate();

document.querySelector('[data-contact]').onclick = () => {
  toggleNav(false);
  location.hash = 'contact';
};
const enquiry = get('enquiry');
let requestId;
enquiry.oninput = () => {
  requestId = null;
  get('status').textContent = '';
};
enquiry.onsubmit = async event => {
  event.preventDefault();
  const fields = Object.fromEntries(new FormData(enquiry));
  const status = get('status');
  if (!fields.name.trim() || !fields.message.trim()) {
    status.textContent = 'Please add your name and question.';
    return;
  }
  if (!fields.email && !fields.phone || fields.phone && fields.phone.replace(/\D/g,'').length < 7) {
    status.textContent = 'Enter a valid phone number or email address.';
    return;
  }
  requestId ??= crypto.randomUUID();
  for (const field of enquiry.elements) field.disabled = true;
  status.textContent = 'Sending…';
  try {
    const response = await fetch('/api/enquiries', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({...fields, id:requestId})
    });
    if (!response.ok || !(await response.json()).saved) throw new Error();
    enquiry.reset();
    requestId = null;
    status.textContent = 'Thanks! ONE REP MAX has received your enquiry.';
  } catch {
    status.textContent = 'We couldn’t save your enquiry. Please try again.';
  } finally {
    for (const field of enquiry.elements) field.disabled = false;
  }
};
