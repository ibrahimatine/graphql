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
                      fail : audits (where:{grade:{_lt : 1}},order_by:{createdAt:asc}){
                          grade
                      }
                      pass : audits (where:{grade:{_gte : 1}},order_by:{createdAt:asc}){
                          grade
                      }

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

                    transaction(
                        where: { type: {_eq: "xp"}, event: {path: {_eq: "/dakar/div-01"}}, path: {_nlike: "%checkpoint%", _nilike: "%piscine-js%"}}
                      ) {
                        amount
                        path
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
            const auditFails = data.data.user[0].fail.length;
            const auditPasses = data.data.user[0].pass.length;
            console.log(auditDone);

            const projects = data.data.transaction;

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
            createProjectBars(projects);
            createPieChart(auditFails, auditPasses);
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

        function createPieChart(auditFails, auditPasses) {
            const data = [
                { name: 'Audits Failed', value: auditFails },
                { name: 'Audits Passed', value: auditPasses }
            ];

            const svg = d3.select('.round-graph').append('svg')
                .attr('width', 400)
                .attr('height', 400)
                .append('g')
                .attr('transform', 'translate(200, 200)');

            const color = d3.scaleOrdinal()
                .domain(data.map(d => d.name))
                .range(['rgb(255, 99, 132)', 'rgb(75, 192, 192)']);

            const arc = d3.arc()
                .outerRadius(150)
                .innerRadius(0);

            const pie = d3.pie()
                .value(d => d.value);

            const g = svg.selectAll('.arc')
                .data(pie(data))
                .enter().append('g')
                .attr('class', 'arc')
                .on('mouseover', function (event, d) {
                    if (d.data && d.data.name) {
                        const total = auditFails + auditPasses;
                        const percentage = ((d.data.value / total) * 100).toFixed(1);
                        d3.select('.legend-text')
                            .text(`${d.data.name}: ${percentage}%`);
                    }
                })
                .on('mouseout', function () {
                    d3.select('.legend-text').text('');
                });

            g.append('path')
                .attr('d', arc)
                .style('fill', d => color(d.data.name));

            g.append('text')
                .attr('transform', d => `translate(${arc.centroid(d)})`)
                .attr('dy', '.35em')
                .style('text-anchor', 'middle')
                .text(d => d.data.name);

            svg.append('text')
                .attr('class', 'legend-text')
                .attr('x', 0)
                .attr('y', -180)
                .attr('text-anchor', 'middle')
                .style('font-size', '14px')
                .style('font-weight', 'bold')
                .text('');
        }

        function createProjectBars(projects) {
            const svg = d3.select('#bar-graph').append('svg')
                .attr('width', 500)
                .attr('height', 500);
        
            const xScale = d3.scaleBand()
                .domain(projects.map(project => project.path))
                .range([0, 800])
                .padding(0.2);
        
            const yScale = d3.scaleLinear()
                .domain([0, d3.max(projects, project => project.amount)])
                .range([500, 0]);
        
            const tooltip = d3.select('#bar-graph')
                .append('div')
                .attr('class', 'tooltip')
                .style('opacity', 0);
        
            svg.selectAll('rect')
                .data(projects)
                .enter()
                .append('rect')
                .attr('x', project => xScale(project.path))
                .attr('y', project => yScale(project.amount))
                .attr('width', xScale.bandwidth())
                .attr('height', project => 500 - yScale(project.amount))
                .attr('fill', 'steelblue')
                .on('mouseover', function (event, project) {
                    tooltip.transition()
                        .duration(200)
                        .style('opacity', 0.9);
                    tooltip.html(`<p>${project.path}: ${project.amount} XP</p>`)
                        .style('left', (event.pageX + 20) + 'px')
                        .style('top', (event.pageY - 30) + 'px');
                })
                .on('mouseout', function () {
                    tooltip.transition()
                        .duration(500)
                        .style('opacity', 0);
                });
        
            svg.append('g')
                .attr('transform', 'translate(0, 500)')
                .call(d3.axisBottom(xScale))
                .selectAll('text')
                .attr('transform', 'translate(-10, 0)rotate(-45)')
                .style('text-anchor', 'end');
        
            svg.append('g')
                .call(d3.axisLeft(yScale)
                    .tickFormat(d => `${d} XP`)
                    .ticks(5));
        }



    })
    .catch(error => console.error(error));
