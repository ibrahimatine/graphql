const username = localStorage.getItem('username');
const email = localStorage.getItem('email');

const password = localStorage.getItem('password');

document.getElementById('username').textContent = username || email;

var logoutBtn = document.getElementById("logout-btn");

logoutBtn.addEventListener("click", function () {

  window.location.href = "login.html";
});

var graphbtn = document.getElementById("btn-graph");

graphbtn.addEventListener("click", function () {
  
  window.location.href = "graph.html";
});


const url = 'https://learn.zone01dakar.sn/api/auth/signin';

// Les informations d'identification doivent être encodées en base64 avec btoa()
const info = username + ':' + password;
const credentials = btoa(info);

// Envoi de la requête POST pour obtenir un JWT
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

    // Send API REQUEST
    // Définissez les options de la requête
    const requestOptions = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${jwt}` // Ajouter le JWT dans l'en-tête d'autorisation
      },
      body: JSON.stringify({
        query: `
        {
          user{
                    auditRatio
                    firstName
                    lastName
                    campus
                    email
                    attrs
                    transactions_aggregate(
                      where: {type: {_eq: "xp"}, _and: {event: {object: {id: {_eq: 100256}}}}}
                    ) {
                      aggregate {
                        sum {
                          amount
                        }
                      }
                    }
                  }
          
          }
        `
      })
    };

    //variable pour stocker la réponse JSON
    let datas;

    // Envoyez la requête à l'API
    fetch('https://learn.zone01dakar.sn/api/graphql-engine/v1/graphql', requestOptions)
      .then(response => response.json())
      .then(json => {
        datas = json;
        processData(datas);
      })
      .catch(error => console.log(error));

    function processData(data) {
      // Récupération des informations
      var name = data.data.user[0].firstName;
      var lastName = data.data.user[0].lastName;
      var campus = data.data.user[0].campus;
      var email = data.data.user[0].email;

      var xp = data.data.user[0].transactions_aggregate.aggregate.sum.amount / 1000;
      console.log("XP Amount:", xp);
      document.getElementById('xp').textContent = Math.round(xp);

      var tel = data.data.user[0].attrs.phone;
      var city = data.data.user[0].attrs.city;
      var country = data.data.user[0].attrs.country;

      var ratio = data.data.user[0].auditRatio;


      // Print info
      document.getElementById('lastname').textContent = lastName;
      document.getElementById('name').textContent = name;
      document.getElementById('campus').textContent = campus;
      document.getElementById('email').textContent = email;
      document.getElementById('tel').textContent = tel;
      document.getElementById('city').textContent = city;
      document.getElementById('country').textContent = country;

      ratio = parseFloat(ratio.toFixed(2));
      document.getElementById('ratio').textContent = ratio;
    }



  })


  .catch(error => console.error(error));
