function dessinerRobes(robes){
    const LC = 46;   // largeur d'un cheval
    const HL = 50;   // hauteur d'une ligne
    const races = ["Toutes", ...new Set((robes.map(d=>d.race)).filter(d => d !== "Toutes"))];
    d3.select("#menuRace").selectAll("option").data(races).join("option")
        .attr("value", r=>r)
        .text(r => r === "Toutes" ? "Toutes les races" : r)
    const svg = d3.select("#robes").append("svg").attr("width", 1150);
    const images = {
        "Bai": "bai", "Bai brun": "bai_brun", "Alezan": "alezan",
        "Alezan crins lavés": "alezan_crins_laves", "Noir": "noir",
        "Gris": "gris", "Isabelle": "isabelle", "Palomino": "palomino",
        "Souris": "souris", "Pie noir": "pie_noir",
        "Pie alezan": "pie_alezan", "Pie bai": "pie_alezan"
    };
    svg.append("defs").selectAll("pattern")
  .data([...new Set(Object.values(images))])   // un motif par image
  .join("pattern")
  .attr("id", nom => "motif-" + nom)
  .attr("patternUnits", "userSpaceOnUse")
  .attr("width", LC).attr("height", HL)        // un cheval = 34 px = 5 %
  .append("image")
  .attr("href", nom => "img/" + nom + ".svg")
  .attr("width", LC).attr("height", 36);
    function majRobes(race){
            const lignes = robes.filter(d => d.race === race);
            const total = d3.sum(lignes, d => +d.nb);
            const pourcentages = lignes.map(d => ({famille:d.famille,pct: +d.nb / total*100})).filter(d => d.pct >= 1);
            const x= d3.scaleLinear().domain([0,100]).range([0,20*LC]);
            const y = d3.scaleBand().domain(pourcentages.map(d => d.famille)).range([0,pourcentages.length*HL]).padding(0.2)
            svg.attr("height", pourcentages.length * HL)
            svg.selectAll("rect").data(pourcentages).join("rect")
                .attr("transform", d => `translate(140,${y(d.famille)})`)
                .attr("width", d => x(d.pct))
                .attr("height", y.bandwidth())
                .attr("fill", d => images[d.famille] ? `url(#motif-${images[d.famille]})` : "#bbb")
            svg.selectAll("text.nom").data(pourcentages).join("text")
                .attr("class", "nom")
                .attr("x", 130)
                .attr("y", d => y(d.famille) + y.bandwidth() / 2)
                .attr("text-anchor", "end")
                .attr("dominant-baseline", "middle")
                .text(d => d.famille);
            svg.selectAll("text.pct").data(pourcentages).join("text")
                .attr("class","pct")
                .attr("x",d=>148+ x(d.pct))
                .attr("y", d => y(d.famille)+y.bandwidth() / 2)
                .attr("dominant-baseline", "middle")
                .text(d => d.pct.toFixed(1) + " %");
        }
    majRobes(races[0])
    d3.select("#menuRace").on("change", function () {
        d3.select("#titreRobes")
        .text("Proportion de chaque Robe : " + this.value);
        majRobes(this.value)
    });
}