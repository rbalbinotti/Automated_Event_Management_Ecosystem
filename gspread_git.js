function automatizarCalendario() {
    const spreadsheet = SpreadsheetApp.openById('sua_spreadsheet');
    const sheet = spreadsheet.getSheetByName("Eventos");
    const data = sheet.getDataRange().getValues();
  
    // Lista de agendas (ID e etapa correspondente)
    const agendas = [
      { id: "seu_id_calendar@group.calendar.google.com", etapa: "Fechado", local: "Thai House" }, 
      { id: "seu_id_calendar@group.calendar.google.com", etapa: "Não fechado", local: "Thai House" }, 
      { id: "seu_id_calendar@group.calendar.google.com", etapa: "Realizado", local: "Thai House" }, 
      { id: "seu_id_calendar@group.calendar.google.com", etapa: "Negociação", local: "Thai House" },
      { id: "seu_id_calendar@group.calendar.google.com", etapa: "Fechado", local: "Kpp" }, 
      { id: "seu_id_calendar@group.calendar.google.com", etapa: "Não fechado", local: "Kpp" },
      { id: "seu_id_calendar@group.calendar.google.com", etapa: "Realizado", local: "Kpp" }, 
      { id: "seu_id_calendar@group.calendar.google.com", etapa: "Negociação", local: "Kpp" }, 
    ];
  
    const inicioDoAno = new Date(new Date().getFullYear(), 0, 1); // 1º de janeiro do ano atual
    const dataFuturoDistante = new Date(8640000000000000); // Data distante no futuro
    const anoAtual = new Date().getFullYear(); // Ano atual
  
    // Itera sobre cada agenda
    agendas.forEach(agenda => {
      const calendar = CalendarApp.getCalendarById(agenda.id);
  
      // Deletar eventos antigos na agenda correspondente
      const eventosParaDeletar = calendar.getEvents(inicioDoAno, dataFuturoDistante);
      // Logger.log(`Encontrados ${eventosParaDeletar.length} eventos para deletar na agenda ${agenda.local} etapa ${agenda.etapa} a partir de ${inicioDoAno}`);
  
      eventosParaDeletar.forEach(evento => {
        try {
          evento.deleteEvent();
          // Logger.log(`Evento deletado: ${evento.getTitle()}`);
        } catch (erroDelecao) {
          // Logger.log(`Erro ao deletar evento ${evento.getTitle()}: ${erroDelecao}`);
        }
      });
  
      // Itera sobre cada linha da planilha (exceto o cabeçalho)
      const colunas = data[0];
      data.slice(1).forEach(row => {
        const dataInicio = new Date(row[colunas.indexOf("Data + Hora início")]);
  
        // Verifica se a data de início pertence ao ano atual e se a etapa corresponde à agenda
        if (dataInicio.getFullYear() >= anoAtual && row[colunas.indexOf("Agendar?")] === true && row[colunas.indexOf("Etapa")] === agenda.etapa && row[colunas.indexOf("Local")] === agenda.local) {
          const dataFim = new Date(dataInicio.getTime() + 4 * 60 * 60 * 1000); // Adiciona 4 horas
  
          const descricao = `Cardápio: ${row[colunas.indexOf("Cardápio")]}\n` +
                            `Total Convidados previstos: ${row[colunas.indexOf("Total Convidados Previsto")]}\n` +
                            `Kids: ${row[colunas.indexOf("Kids")]}\n` +
                            `Observação: ${row[colunas.indexOf("Observação")]}`;
  
          // Cria o evento na agenda correspondente
          try {
            calendar.createEvent(
              `${agenda.etapa} - ${row[colunas.indexOf("Empresa")]}`,
              dataInicio,
              dataFim,
              { description: descricao }
            );
            // Logger.log(`Evento criado na agenda ${agenda.etapa}: ${agenda.etapa} - ${row[colunas.indexOf("Empresa")]}`);
          } catch (erroEvento) {
            // Logger.log(`Erro ao criar evento na agenda ${agenda.etapa}: ${erroEvento}`);
          }
        }
      });
    });
  }