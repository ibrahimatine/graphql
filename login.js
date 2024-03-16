
const form = document.querySelector('form');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const usernameOrEmail = form.elements['username-or-email'].value;
  const password = form.elements['password'].value;
 // const hashedPassword = hashPassword(password)
  localStorage.setItem('username', usernameOrEmail);
  localStorage.setItem('password', password);

  const url = 'https://learn.zone01dakar.sn/api/auth/signin';

  const info = usernameOrEmail + ':' + password;
  const credentials = customBtoa(info);

  fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': 'Basic ' + credentials,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({}),
  })
    .then(response => response.json())
    .then(data => {
      // Extraire le JWT de la réponse
      const jwt = data;

      // Vérifier la validité du JWT
      if (jwt && jwt.length > 0) {
        // Rediriger l'utilisateur vers la page "index.html"
        window.location.href = 'index.html';
      } else {
        // Afficher un message d'erreur si le JWT n'est pas valide
        const errorMessage = 'Invalid Username or password';
        document.getElementById('error-message').textContent = errorMessage;
        console.error(errorMessage);
      }

    })
    .catch(error => console.error(error));

});

// algorithme de hachage SHA-256 pour hacher le mot de passe
// function hashPassword(password) {
//   const crypto = require('crypto');
//   const hash = crypto.createHash('sha256');
//   hash.update(password);
//   return hash.digest('hex');
// }

function customBtoa(input) { // funtion qui gére les accents 
  const encoder = new TextEncoder();
  const uint8Array = encoder.encode(input);
  let binaryString = '';
  uint8Array.forEach(byte => {
    binaryString += String.fromCharCode(byte);
  });
  return btoa(binaryString);
}

