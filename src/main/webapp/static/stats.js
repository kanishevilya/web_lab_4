const modal = document.getElementById('modal');
const openBtn = document.getElementById('open-clear');
const cancelBtn = document.getElementById('cancel-clear');

function openModal() {
    modal.hidden = false;
    cancelBtn.focus();
}

function closeModal() {
    modal.hidden = true;
    openBtn.focus();
}

openBtn.addEventListener('click', openModal);
cancelBtn.addEventListener('click', closeModal);

modal.addEventListener('click', e => {
    if (e.target === modal) closeModal();
});

document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
});
