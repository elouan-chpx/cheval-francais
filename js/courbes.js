function dessinerCourbes(naissances,dep) {
  const races = d3.rollups(
      naissances,
      v => d3.sum(v, d => +d.nb),   // total de 2008 à 2023
      d => d.race
    )
    .sort((a, b) => b[1] - a[1])    // du plus grand au plus petit
    .slice(0, 12)                   // les 12 premières
    .map(d => d[0]);                // on garde seulement le nom

  const annees = d3.range(2008, 2024);
  const donnees = dep ? naissances.filter(d => d.dep === dep) : naissances;
  const parRace = d3.rollup(
    donnees,
    v => d3.sum(v, d => +d.nb),
    d => d.race,       // GROUP BY race...
    d => +d.annee      // ... puis année
  );
  const L = 200, H = 120; //taille
  const m = { haut: 22, droite: 12, bas: 20, gauche: 40 }; // marges
  const x = d3.scaleLinear().domain([2008, 2023]).range([m.gauche, L - m.droite]);
  d3.select("#courbes").selectAll("svg")
    .data(races)
    .join("svg")                  // un petit graphique par race
    .attr("width", L)
    .attr("height", H)
    .each(function (race) {       // pour chacun :
      const svg = d3.select(this);
      svg.selectAll("*").remove();
      const serie = annees.map(a => ({ annee: a, nb: parRace.get(race)?.get(a) || 0 }));
      const y = d3.scaleLinear()
        .domain([0, d3.max(serie, d => d.nb) || 1])
        .range([H - m.bas, m.haut]);

      const ligne = d3.line().x(d => x(d.annee)).y(d => y(d.nb));

      svg.append("text").attr("x", m.gauche).attr("y", 14)
        .attr("font-size", 12).text(race);
      svg.append("g").attr("transform", `translate(0,${H - m.bas})`)
        .call(d3.axisBottom(x).tickValues([2008, 2015, 2023]).tickFormat(d3.format("d")));
      svg.append("g").attr("transform", `translate(${m.gauche},0)`)
        .call(d3.axisLeft(y).ticks(3));
      svg.append("path").attr("d", ligne(serie))
        .attr("fill", "none").attr("stroke", "steelblue").attr("stroke-width", 2);
    });
}