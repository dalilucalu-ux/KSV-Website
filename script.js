const navigation = document.querySelector('.navigation');

// Native details remains usable when JavaScript is unavailable.
navigation.addEventListener('click', (event) => {
  if (event.target.closest('nav a')) navigation.open = false;
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navigation.open) {
    navigation.open = false;
    navigation.querySelector('summary').focus();
  }
});
