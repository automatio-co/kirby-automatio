window.panel.plugin("automatio/research", {
  components: {
    "k-automatio-view": {
      props: { endpoint: String },
      template: `
        <k-panel-inside class="k-automatio-view">
          <k-header>Research with Automatio</k-header>
          <p style="margin-bottom: 1rem">The agent searches the web, opens pages and writes the answer with its sources. Each use spends credits of the site's Automatio key.</p>
          <div ref="desk"></div>
        </k-panel-inside>
      `,
      mounted() {
        const desk = this.$refs.desk;
        desk.setAttribute("data-url", this.endpoint);
        desk.setAttribute("data-json", "1");
        desk.setAttribute("data-draft", "1");
        desk.automatioHeaders = () => ({ "x-csrf": window.panel.system.csrf });
        window.AutomatioDesk.start(desk);
      },
    },
  },
});
