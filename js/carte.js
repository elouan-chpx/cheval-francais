function createViz() {
  const svg = d3.select("#carte").append("svg")
    .attr("width", 700).attr("height", 700);
    Promise.all([
      d3.json("data/departements.geojson"),
      d3.csv("data/naissances.csv"),
      d3.csv("data/robes.csv"),
      d3.json("data/pedigrees.json")
    ]).then(function ([geo, naissances,robes,pedigrees]) {
    const proj = d3.geoConicConformal()
      .parallels([44, 49]).rotate([-3, 0])
      .fitSize([700, 700], geo);
    const path = d3.geoPath().projection(proj);
    const km2 = d3.geoArea(geo.features[0]) * 6371 ** 2;
    function codeDonnees(code) {
      return (code === "2A" || code === "2B") ? "20" : code;
    }
    const surface = d3.rollup(
      geo.features,
      v => d3.sum(v,f => d3.geoArea(f)*6371**2),
      f => codeDonnees(f.properties.code)
    )
    const couleur = d3.scaleThreshold().domain([2, 4, 7, 12, 25, 50]).range(d3.schemeYlGnBu[7]); 
    let annee = "2023", race = "Toutes";

    function texteClasse(i) {
      const seuils = couleur.domain();
      if (i === 0) return "moins de " + seuils[0];
      if (i === seuils.length) return seuils[i - 1] + " et plus";
      return seuils[i - 1] + " à " + seuils[i];
    }

    const cases = d3.select("#legende").selectAll("span")
      .data(couleur.range())
      .join("span")
      .attr("class","case")
    cases.append("span")                
      .attr("class", "carre")
      .style("background", c => c);

    const textes = cases.append("span");
    const formes = svg.selectAll("path")
      .data(geo.features)
      .join("path")
      .attr("d", path)
      .attr("stroke", "white");

    function majCarte(){
      couleur.domain(race === "Toutes" ? [2, 4, 7, 12, 25, 50] : [0.1, 0.25, 0.5, 1, 2.5, 5]);
      textes.text((c, i) => texteClasse(i));
      const minimum = race === "Toutes" ? 30 : 5;
      const total = d3.rollup(
            naissances.filter(d => d.annee === annee && (race === "Toutes" || d.race === race)),
            v => d3.sum(v, d => +d.nb),
            d => d.dep
      );
    function nb(f) {
      return total.get(codeDonnees(f.properties.code)) || 0;
    }
    function densite(f) {
      return nb(f) / surface.get(codeDonnees(f.properties.code)) * 100;
    }

    formes.attr("fill", f => nb(f) < minimum ? "#ddd" : couleur(densite(f)));

    formes.selectAll("title")
      .data(f => [f])
      .join("title")
      .text(f => f.properties.nom + " : " + nb(f) + " naissances, "
              + densite(f).toFixed(1) + " pour 100 km²");
      }
    majCarte();
    dessinerCourbes(naissances);
    dessinerRobes(robes);
    dessinerArbre(pedigrees);
    d3.select("#menuRace").on("change.carte", function () {
      race = this.value;
      majCarte();
    });
    formes.on("click", function (event, f) {
      const code = codeDonnees(f.properties.code);
      dessinerCourbes(naissances, code);
      d3.select("#titreCourbes")
        .text("Naissances par race : " + (code === "20" ? "Corse" : f.properties.nom));
      formes.attr("stroke", "white").attr("stroke-width", 1);
      d3.select(this).raise().attr("stroke", "black").attr("stroke-width", 2);
    });

    d3.select("#retour").on("click", function () {
      dessinerCourbes(naissances);
      d3.select("#titreCourbes").text("Naissances par race, France métropolitaine");
      formes.attr("stroke", "white").attr("stroke-width", 1);
    });
    d3.select("#curseur").on("input", function () {
      d3.select("#anneeTexte").text(this.value);
      annee=this.value;
      majCarte();
      });
    });

}