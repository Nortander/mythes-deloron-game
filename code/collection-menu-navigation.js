// Consultation context only: no catalogue, ownership or profile mutation.
document.getElementById('collection-menu-context').hidden = new URLSearchParams(location.search).get('from') !== 'menu';
