const form = document.querySelector<HTMLFormElement>('#event-booking')!
const date = form.querySelector<HTMLInputElement>('[name=date]')!
const summary = document.querySelector<HTMLElement>('#booking-summary')!
const message = document.querySelector<HTMLTextAreaElement>('#booking-message')!
const copyStatus = document.querySelector<HTMLElement>('#booking-status')!
const errorMessage = document.querySelector<HTMLElement>('#booking-error')!
const shanghaiDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' })

const fieldErrors: Record<string, string> = {
  name: 'Enter your full name.',
  email: 'Enter a valid email address.',
  type: 'Choose an event type.',
  guests: 'Enter a whole number of guests greater than zero.',
}

function validateDate() {
  const value = date.value.trim()
  const day = new Date(value + 'T00:00:00Z')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(day.getTime()) ||
      day.toISOString().slice(0, 10) !== value) {
    return 'Enter a valid date in YYYY-MM-DD format.'
  }
  return value < shanghaiDate.format() ? 'Choose today or a future date.' : ''
}

form.addEventListener('submit', event => {
  event.preventDefault()
  const dateError = validateDate()
  date.setCustomValidity(dateError)
  const invalid = form.querySelector<HTMLInputElement | HTMLSelectElement>('input:invalid, select:invalid')
  if (invalid) {
    errorMessage.textContent = invalid === date ? dateError : fieldErrors[invalid.name]
    invalid.setAttribute('aria-invalid', 'true')
    invalid.setAttribute('aria-errormessage', errorMessage.id)
    invalid.focus()
    return
  }
  const fields = new FormData(form)
  const value = (name: string) => String(fields.get(name) ?? '').trim()
  const phone = value('phone')
  const notes = value('notes')

  message.value = [
    'Event enquiry for WUNPARK Shanghai, Sun Palace',
    '',
    `Name: ${value('name')}`,
    `Email: ${value('email')}`,
    ...(phone ? [`Phone: ${phone}`] : []),
    `Event type: ${value('type')}`,
    `Preferred date: ${value('date')}`,
    `Estimated guests: ${value('guests')}`,
    ...(notes ? ['', notes] : []),
  ].join('\n')
  copyStatus.textContent = ''
  summary.hidden = false
  message.focus()
})

form.addEventListener('input', () => {
  const invalid = form.querySelector('[aria-invalid=true]')
  invalid?.removeAttribute('aria-invalid')
  invalid?.removeAttribute('aria-errormessage')
  errorMessage.textContent = ''
  date.setCustomValidity('')
  summary.hidden = true
  message.value = ''
  copyStatus.textContent = ''
})

document.querySelector<HTMLButtonElement>('#booking-copy')!.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(message.value)
    copyStatus.textContent = 'Enquiry copied.'
  } catch {
    message.focus()
    message.select()
    copyStatus.textContent = 'Select Copy to save the highlighted enquiry.'
  }
})

form.querySelector<HTMLButtonElement>('button[type=submit]')!.disabled = false
