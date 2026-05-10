"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const app = new EatoPortfolio();
  app.init();
});

class EatoPortfolio {
  constructor() {
    this.navbar = document.querySelector(".navbar");
    this.menuButton = document.querySelector(".menu-button");
    this.mobileMenu = document.querySelector(".mobile-menu");
    this.navLinks = document.querySelectorAll(".nav-links a, .mobile-menu a");

    this.restaurantChat = document.querySelector("#restaurantChat");
    this.restaurantChoices = document.querySelector("#restaurantChoices");
    this.officeAgent = document.querySelector("#officeAgent");

    this.officeMessages = [
      {
        type: "bot",
        text: "Olá! Eu sou o agente virtual do escritório contábil. Como posso te ajudar hoje?"
      },
      {
        type: "user",
        text: "Quero abrir um CNPJ para prestar serviços."
      },
      {
        type: "bot",
        text: "Perfeito. Você pretende abrir como MEI, ME ou ainda não sabe qual formato é melhor?"
      },
      {
        type: "user",
        text: "Ainda não sei. Quero pagar menos imposto e ficar regularizado."
      },
      {
        type: "bot",
        text: "Entendi. Qual será sua atividade principal e qual sua previsão de faturamento mensal?"
      },
      {
        type: "user",
        text: "Consultoria empresarial. No começo, entre R$ 8 mil e R$ 12 mil por mês."
      },
      {
        type: "bot",
        text: "Com esse perfil, provavelmente MEI não será a melhor opção. Vou encaminhar uma análise para avaliar ME, LTDA e Simples Nacional."
      },
      {
        type: "bot",
        text: "Também já preparei uma lista inicial de documentos: RG, CPF, comprovante de residência, título de eleitor e endereço fiscal."
      },
      {
        type: "user",
        text: "Ótimo. Pode agendar uma conversa com o contador?"
      },
      {
        type: "system",
        text: "Agente finalizou: lead qualificado, dados coletados, oportunidade criada no CRM e reunião sugerida com o contador."
      }
    ];
  }

  init() {
    this.initNavbarScroll();
    this.initMobileMenu();
    this.initActiveNavigation();
    this.initRevealAnimation();
    this.initDemoButtons();

    this.startRestaurantFlow();
    this.resetOfficeDemo();
  }

  initNavbarScroll() {
    if (!this.navbar) return;

    const updateNavbar = () => {
      this.navbar.classList.toggle("navbar-scrolled", window.scrollY > 24);
    };

    updateNavbar();

    window.addEventListener("scroll", updateNavbar, {
      passive: true
    });
  }

  initMobileMenu() {
    if (!this.menuButton || !this.mobileMenu) return;

    this.menuButton.addEventListener("click", () => {
      const isOpen = this.mobileMenu.classList.toggle("open");

      this.menuButton.setAttribute(
        "aria-label",
        isOpen ? "Fechar menu" : "Abrir menu"
      );

      const icon = this.menuButton.querySelector("i");

      if (icon) {
        icon.className = isOpen ? "fa-solid fa-xmark" : "fa-solid fa-bars";
      }
    });

    this.mobileMenu.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        this.mobileMenu.classList.remove("open");

        const icon = this.menuButton.querySelector("i");

        if (icon) {
          icon.className = "fa-solid fa-bars";
        }
      });
    });
  }

  initActiveNavigation() {
    const sections = document.querySelectorAll("section[id], header[id]");

    if (!sections.length || !this.navLinks.length) return;

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          const id = entry.target.getAttribute("id");

          this.navLinks.forEach(link => {
            const href = link.getAttribute("href");
            link.classList.toggle("active", href === `#${id}`);
          });
        });
      },
      {
        threshold: 0.35
      }
    );

    sections.forEach(section => observer.observe(section));
  }

  initRevealAnimation() {
    const elements = document.querySelectorAll(".reveal");

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.16
      }
    );

    elements.forEach(element => observer.observe(element));
  }

  initDemoButtons() {
    const resetButtons = document.querySelectorAll("[data-reset]");
    const demoButtons = document.querySelectorAll("[data-demo]");

    resetButtons.forEach(button => {
      button.addEventListener("click", () => {
        if (button.dataset.reset === "restaurant") {
          this.startRestaurantFlow();
        }

        if (button.dataset.reset === "office") {
          this.resetOfficeDemo();
        }
      });
    });

    demoButtons.forEach(button => {
      button.addEventListener("click", () => {
        if (button.dataset.demo === "office") {
          this.runOfficeDemo(button);
        }
      });
    });
  }

  async startRestaurantFlow() {
    if (!this.restaurantChat || !this.restaurantChoices) return;

    this.restaurantChat.innerHTML = "";
    this.restaurantChoices.innerHTML = "";

    await this.addMessageWithDelay(
      this.restaurantChat,
      "bot",
      "Olá! Bem-vindo ao Restaurante Sabor da Casa. Como posso te ajudar?"
    );

    this.renderChoices([
      {
        label: "Fazer reserva",
        action: () => this.restaurantReservationFlow()
      },
      {
        label: "Ver cardápio",
        action: () => this.restaurantMenuFlow()
      },
      {
        label: "Pedir delivery",
        action: () => this.restaurantDeliveryFlow()
      }
    ]);
  }

  async restaurantReservationFlow() {
    this.disableChoices();

    await this.addMessageWithDelay(
      this.restaurantChat,
      "user",
      "Quero fazer uma reserva."
    );

    await this.addMessageWithDelay(
      this.restaurantChat,
      "bot",
      "Claro. Para quantas pessoas será a reserva?"
    );

    this.renderChoices([
      {
        label: "2 pessoas",
        action: () => this.restaurantReservationPeople("2 pessoas")
      },
      {
        label: "4 pessoas",
        action: () => this.restaurantReservationPeople("4 pessoas")
      },
      {
        label: "6 pessoas",
        action: () => this.restaurantReservationPeople("6 pessoas")
      }
    ]);
  }

  async restaurantReservationPeople(people) {
    this.disableChoices();

    await this.addMessageWithDelay(this.restaurantChat, "user", people);

    await this.addMessageWithDelay(
      this.restaurantChat,
      "bot",
      "Perfeito. Qual horário você prefere?"
    );

    this.renderChoices([
      {
        label: "19h",
        action: () => this.restaurantReservationTime(people, "19h")
      },
      {
        label: "20h",
        action: () => this.restaurantReservationTime(people, "20h")
      },
      {
        label: "21h",
        action: () => this.restaurantReservationTime(people, "21h")
      }
    ]);
  }

  async restaurantReservationTime(people, time) {
    this.disableChoices();

    await this.addMessageWithDelay(this.restaurantChat, "user", time);

    await this.addMessageWithDelay(
      this.restaurantChat,
      "bot",
      "Temos disponibilidade. Você prefere área interna ou varanda?"
    );

    this.renderChoices([
      {
        label: "Área interna",
        action: () => this.finishReservation(people, time, "área interna")
      },
      {
        label: "Varanda",
        action: () => this.finishReservation(people, time, "varanda")
      }
    ]);
  }

  async finishReservation(people, time, area) {
    this.disableChoices();

    await this.addMessageWithDelay(this.restaurantChat, "user", area);

    await this.addMessageWithDelay(
      this.restaurantChat,
      "bot",
      `Reserva confirmada para ${people}, às ${time}, na ${area}.`
    );

    await this.addMessageWithDelay(
      this.restaurantChat,
      "system",
      "Fluxo finalizado: reserva registrada, cliente qualificado e equipe notificada automaticamente."
    );

    this.renderChoices([
      {
        label: "Começar novamente",
        action: () => this.startRestaurantFlow()
      }
    ]);
  }

  async restaurantMenuFlow() {
    this.disableChoices();

    await this.addMessageWithDelay(
      this.restaurantChat,
      "user",
      "Quero ver o cardápio."
    );

    await this.addMessageWithDelay(
      this.restaurantChat,
      "bot",
      "Claro. Qual categoria você deseja ver?"
    );

    this.renderChoices([
      {
        label: "Pratos principais",
        action: () => this.showMenuCategory("Pratos principais")
      },
      {
        label: "Bebidas",
        action: () => this.showMenuCategory("Bebidas")
      },
      {
        label: "Sobremesas",
        action: () => this.showMenuCategory("Sobremesas")
      }
    ]);
  }

  async showMenuCategory(category) {
    this.disableChoices();

    await this.addMessageWithDelay(this.restaurantChat, "user", category);

    const menus = {
      "Pratos principais": "Risoto de camarão, filé ao molho madeira, massa artesanal e salmão grelhado.",
      "Bebidas": "Sucos naturais, refrigerantes, drinks sem álcool, água com gás e cafés especiais.",
      "Sobremesas": "Brownie com sorvete, pudim artesanal, cheesecake e mousse de chocolate."
    };

    await this.addMessageWithDelay(
      this.restaurantChat,
      "bot",
      menus[category]
    );

    await this.addMessageWithDelay(
      this.restaurantChat,
      "bot",
      "Deseja fazer uma reserva ou voltar ao início?"
    );

    this.renderChoices([
      {
        label: "Fazer reserva",
        action: () => this.restaurantReservationFlow()
      },
      {
        label: "Voltar ao início",
        action: () => this.startRestaurantFlow()
      }
    ]);
  }

  async restaurantDeliveryFlow() {
    this.disableChoices();

    await this.addMessageWithDelay(
      this.restaurantChat,
      "user",
      "Quero pedir delivery."
    );

    await this.addMessageWithDelay(
      this.restaurantChat,
      "bot",
      "Perfeito. Para delivery, o chatbot pode coletar pedido, endereço, forma de pagamento e enviar tudo para a cozinha."
    );

    await this.addMessageWithDelay(
      this.restaurantChat,
      "system",
      "Fluxo demonstrativo: pedido iniciado, dados do cliente coletados e integração pronta para WhatsApp ou sistema interno."
    );

    this.renderChoices([
      {
        label: "Ver cardápio",
        action: () => this.restaurantMenuFlow()
      },
      {
        label: "Começar novamente",
        action: () => this.startRestaurantFlow()
      }
    ]);
  }

  renderChoices(choices) {
    if (!this.restaurantChoices) return;

    this.restaurantChoices.innerHTML = "";

    choices.forEach(choice => {
      const button = document.createElement("button");

      button.className = "choice-button";
      button.type = "button";
      button.textContent = choice.label;

      button.addEventListener("click", choice.action);

      this.restaurantChoices.appendChild(button);
    });
  }

  disableChoices() {
    if (!this.restaurantChoices) return;

    const buttons = this.restaurantChoices.querySelectorAll("button");

    buttons.forEach(button => {
      button.disabled = true;
    });
  }

  resetOfficeDemo() {
    if (!this.officeAgent) return;

    this.officeAgent.innerHTML = "";

    this.addMessage(
      this.officeAgent,
      "bot",
      "Clique em “Executar conversa” para ver um agente de IA atendendo como um assistente de escritório contábil."
    );
  }

  async runOfficeDemo(button) {
    if (!this.officeAgent) return;

    this.setButtonLoading(button, true, "Conversando...");

    this.officeAgent.innerHTML = "";

    for (const message of this.officeMessages) {
      await this.sleep(800);

      this.addMessage(this.officeAgent, message.type, message.text);
      this.scrollToBottom(this.officeAgent);
    }

    this.setButtonLoading(button, false, "Executar conversa");
  }

  async addMessageWithDelay(container, type, text) {
    await this.sleep(520);
    this.addMessage(container, type, text);
    this.scrollToBottom(container);
  }

  addMessage(container, type, text) {
    const message = document.createElement("div");

    message.className = `message ${type}`;
    message.textContent = text;

    container.appendChild(message);
  }

  setButtonLoading(button, isLoading, label) {
    if (!button) return;

    button.disabled = isLoading;
    button.textContent = label;
    button.style.opacity = isLoading ? "0.75" : "1";
  }

  scrollToBottom(element) {
    element.scrollTo({
      top: element.scrollHeight,
      behavior: "smooth"
    });
  }

  sleep(milliseconds) {
    return new Promise(resolve => {
      window.setTimeout(resolve, milliseconds);
    });
  }
}