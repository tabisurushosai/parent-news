document.addEventListener('DOMContentLoaded', () => {
    const dateElement = document.getElementById('current-date');
    const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
    dateElement.textContent = new Date().toLocaleDateString('ja-JP', options);
});
