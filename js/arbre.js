function dessinerArbre(pedigrees){
    const familles = {
        "Selle Francais": "Selle Français", "Selle Francais Section A": "Selle Français",
        "Selle Francais Section B": "Selle Français", "Pur Sang": "Pur Sang",
        "Anglo-Arabe": "Anglo-arabe", "*Anglo-Arabe*": "Anglo-arabe",
        "Trotteur Francais": "Trotteur Français", "Demi Sang": "Demi-sang"
    };
    const couleurRace = d3.scaleOrdinal()
        .domain(["Selle Français", "Pur Sang", "Anglo-arabe", "Trotteur Français", "Demi-sang", "Autre race"])
        .range(["#0072B2", "#D55E00", "#E69F00", "#009E73", "#56B4E9", "#999999"]);
    const svg = d3.select("#arbre").append("svg")
        .attr("width", 1150).attr("height", 620);

    function majArbre(nom) {
    // on transforme le json en un arbre d3
        const racine = d3.hierarchy(pedigrees[nom], d => [d.pere, d.mere].filter(p => p));
    //d3 calcule la place de chaque cheval
        d3.tree().size([620, 770])(racine);
        const nbFois = d3.rollup(racine.descendants(), v => v.length, d => d.data.id);
        racine.each(d => {
            d.repete = nbFois.get(d.data.id) > 1;   // true ou false
        });
        svg.selectAll("*").remove();
        const g = svg.append("g").attr("transform", "translate(190,0)");

    // liens
        g.selectAll("path").data(racine.links()).join("path")
            .attr("fill", "none").attr("stroke", "#bbb")
            .attr("d", d3.linkHorizontal().x(d => d.y).y(d => d.x));

    // on fait un groupe par cheval
        const noeuds = g.selectAll("g").data(racine.descendants()).join("g")
            .attr("transform", d => `translate(${d.y},${d.x})`);

        noeuds.append("circle").attr("r",6).attr("fill",d => couleurRace(familles[d.data.race] || "Autre race")).attr("stroke",d => d.repete ? "black":"none").attr("stroke-width",d => d.repete ? 3:1); // si on voit un recoupement dans l'arbre (consanguinité), on surligne le noeud en gras

        noeuds.append("text").attr("dominant-baseline","middle").attr("font-weight",d=>d.repete ? "bold":"normal").text(d => d.data.nom).attr("x", d => d.children ? 0 : 12).attr("y", d => d.children ? 15 : 0); //avant on avait le texte des derniers noeuds de l'arbre qui se recouvraient donc j'ai choisi de le mettre à droite des derniers noeuds
  }
  const cases = d3.select("#legendeArbre").selectAll("span")
  .data(couleurRace.domain())        // les noms des races
  .join("span").attr("class", "case");
    cases.append("span").attr("class", "carre").style("background", r => couleurRace(r));
    cases.append("span").text(r => r);
  majArbre("Jappeloup");
  d3.select("#listeChevaux").selectAll("option")
  .data(Object.keys(pedigrees)).join("option")
  .attr("value", n => n);

d3.select("#chercheCheval").on("change", function () {
  if (pedigrees[this.value]) {
    majArbre(this.value);
    d3.select("#titreArbre").text("Arbre généalogique : " + this.value);
  }
});



}