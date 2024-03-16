const username = localStorage.getItem('username');
const email = localStorage.getItem('email');
const password = localStorage.getItem('password');

// Vérifier si les informations de connexion existent
if (!username || !password) {
    // Rediriger l'utilisateur vers la page de connexion
    window.location.href = "index.html";
}

document.getElementById('username').textContent = username || email;

var logoutBtn = document.getElementById("logout-btn");

logoutBtn.addEventListener("click", function () {
    window.location.href = "index.html";
});

var graphbtn = document.getElementById("btn-graph");

graphbtn.addEventListener("click", function () {
    window.location.href = "graph.html";
});

const url = 'https://learn.zone01dakar.sn/api/auth/signin';

const info = username + ':' + password;
const credentials = btoa(info);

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
        const jwt = data;

        const requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${jwt}`
            },
            body: JSON.stringify({
                query: `
          {
            user {
              auditRatio
              totalUp
              totalDown
              transactions(
                order_by: [{ type: desc }, { amount: desc }]
                distinct_on: [type]
                where: {
                  type: { _like: "skill_%" }
                }
              ) {
                type
                amount
              }
            }
          }
        `
            })
        };

        let dt;

        fetch('https://learn.zone01dakar.sn/api/graphql-engine/v1/graphql', requestOptions)
            .then(response => response.json())
            .then(json => {
                dt = json;
                processData(dt);
            })
            .catch(error => console.log(error));

        function processData(data) {
            //graph for ratio
            let ratio = data.data.user[0].auditRatio;
            const auditRatio = ratio.toFixed(2);
            const auditDone = Math.round(data.data.user[0].totalUp / 1000);
            const auditReceived = Math.round(data.data.user[0].totalDown / 1000);
            console.log(auditDone);
            var ctx = document.getElementById('audits').getContext('2d');
            var audits = new Chart(ctx, {
                type: 'polarArea',
                data: {
                    labels: ['auditDone', 'auditReceived'],
                    datasets: [{
                        data: [auditDone, auditReceived],
                        backgroundColor: [
                            'rgb(255, 99, 132)',
                            'rgb(75, 192, 192)'
                        ],
                    }]
                }
            });

            //graph for skills

            const skills = data.data.user[0].transactions;
            skills.sort((a, b) => b.amount - a.amount);
            var skillAmounts = [];
            var skillTypes = [];
            for (let i = 0; i < skills.length; i++) {

                var skillAmount = skills[i].amount
                skillAmounts.push(skillAmount)
                var skillType = skills[i].type
                skillTypes.push(skillType)

            }
            console.log("skillAmounts:", skillAmounts);
            console.log("skillTypes:", skillTypes);

            var ctx = document.getElementById('skills').getContext('2d');
            var Skills = new Chart(ctx, {
                type: 'radar',
                data: {
                    labels: skillTypes,
                    datasets: [{
                        label: 'Your skills',
                        data: skillAmounts,
                        fill: true,
                        backgroundColor: 'rgba(54, 162, 235, 0.2)',
                        borderColor: 'rgb(54, 162, 235)',
                        pointBackgroundColor: 'rgb(54, 162, 235)',
                        pointBorderColor: '#fff',
                        pointHoverBackgroundColor: '#fff',
                        pointHoverBorderColor: 'rgb(54, 162, 235)'
                    }]
                }
            });

        }
    })
    .catch(error => console.error(error));
