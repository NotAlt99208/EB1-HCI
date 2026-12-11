document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;

  // Utilidad compartida para diálogos de confirmación (Prevención de errores)
  const dialog = document.getElementById("confirm-dialog");
  const dialogTitle = document.getElementById("dialog-title");
  const dialogMessage = document.getElementById("dialog-message");
  const dialogCancelBtn = document.getElementById("dialog-cancel-btn");
  const dialogAcceptBtn = document.getElementById("dialog-accept-btn");
  let onDialogConfirm = null;

  function openConfirmDialog({ title, message, acceptLabel = "Confirmar", onConfirm }) {
    if (!dialog) return;
    dialogTitle.textContent = title;
    dialogMessage.textContent = message;
    dialogAcceptBtn.textContent = acceptLabel;
    onDialogConfirm = onConfirm;
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function closeConfirmDialog() {
    if (!dialog) return;
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
    onDialogConfirm = null;
  }

  if (dialogCancelBtn) {
    dialogCancelBtn.addEventListener("click", closeConfirmDialog);
  }

  if (dialogAcceptBtn) {
    dialogAcceptBtn.addEventListener("click", () => {
      if (typeof onDialogConfirm === "function") {
        onDialogConfirm();
      }
      closeConfirmDialog();
    });
  }

  // Utilidad para desplegar explicaciones "¿Por qué?" de las tarjetas de IA
  function setupWhyToggle(btnId, boxId) {
    const btn = document.getElementById(btnId);
    const box = document.getElementById(boxId);
    if (!btn || !box) return;

    btn.addEventListener("click", () => {
      const isHidden = box.hasAttribute("hidden");
      if (isHidden) {
        box.removeAttribute("hidden");
        btn.setAttribute("aria-expanded", "true");
      } else {
        box.setAttribute("hidden", "");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ==========================================================================
     LÓGICA SEGMENTO 1: TRABAJADORES CON POCO TIEMPO
     ========================================================================== */
  if (page === "segmento1") {
    let cart = [
      { id: "p1", title: "Pack Saltado Criollo (500g)", price: 12.0, qty: 1 },
      { id: "p2", title: "Papa Amarilla Lavada (1 kg)", price: 6.0, qty: 1 }
    ];

    const feedbackBanner = document.getElementById("toast-feedback");
    const footerSummary = document.getElementById("footer-cart-summary");
    const tabCartCount = document.getElementById("tab-cart-count");
    const viewCartTotal = document.getElementById("view-cart-total");
    const cartItemsList = document.getElementById("cart-items-list");

    function showFeedback(text, isError = false) {
      feedbackBanner.textContent = text;
      feedbackBanner.classList.toggle("is-error", isError);
      feedbackBanner.removeAttribute("hidden");
    }

    function updateCartUI() {
      const totalQty = cart.reduce((acc, item) => acc + item.qty, 0);
      const totalAmount = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

      footerSummary.textContent = `${totalQty} prod. • S/ ${totalAmount.toFixed(2)}`;
      tabCartCount.textContent = totalQty;
      viewCartTotal.textContent = `S/ ${totalAmount.toFixed(2)}`;

      cartItemsList.innerHTML = "";
      if (cart.length === 0) {
        const li = document.createElement("li");
        li.className = "cart-item-row";
        li.textContent = "Tu lista rápida está vacía.";
        cartItemsList.appendChild(li);
        return;
      }

      cart.forEach((item) => {
        const li = document.createElement("li");
        li.className = "cart-item-row";
        li.innerHTML = `
          <div>
            <strong>${item.title}</strong>
            <div class="helper-text">Cantidad: ${item.qty} • Subtotal: S/ ${(item.price * item.qty).toFixed(2)}</div>
          </div>
          <button type="button" class="btn btn-outline btn-sm text-danger" data-remove-id="${item.id}">
            Quitar
          </button>
        `;
        cartItemsList.appendChild(li);
      });

      cartItemsList.querySelectorAll("[data-remove-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.removeId;
          cart = cart.filter((item) => item.id !== id);
          updateCartUI();
          showFeedback("Producto eliminado de tu pedido.");
        });
      });
    }

    function addProductToCart(id, title, price) {
      const existing = cart.find((item) => item.id === id);
      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({ id, title, price, qty: 1 });
      }
      updateCartUI();
      showFeedback(`✔ "${title}" añadido a tu lista rápida.`);
    }

    // Sub-pestañas enfocadas (Abierto ahora / Retiro rápido / Mi pedido)
    const subTabs = document.querySelectorAll(".sub-tab");
    const viewCatalogo = document.getElementById("view-catalogo");
    const viewPedido = document.getElementById("view-pedido");
    const productCards = document.querySelectorAll(".product-card");

    function switchSubTab(tabName) {
      subTabs.forEach((tab) => {
        const active = tab.dataset.subtab === tabName;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-pressed", String(active));
      });

      if (tabName === "pedido") {
        viewCatalogo.setAttribute("hidden", "");
        viewPedido.removeAttribute("hidden");
      } else {
        viewPedido.setAttribute("hidden", "");
        viewCatalogo.removeAttribute("hidden");

        productCards.forEach((card) => {
          if (tabName === "retiro") {
            const isRetiro = card.dataset.retiro === "true";
            card.hidden = !isRetiro;
          } else {
            card.hidden = false;
          }
        });
      }
    }

    subTabs.forEach((tab) => {
      tab.addEventListener("click", () => switchSubTab(tab.dataset.subtab));
    });

    // Búsqueda rápida por texto y simulación por voz
    const searchForm = document.getElementById("quick-search-form");
    const searchInput = document.getElementById("quick-search-input");
    const searchFeedback = document.getElementById("search-feedback");
    const voiceBtn = document.getElementById("quick-voice-btn");

    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const query = searchInput.value.trim().toLowerCase();
      switchSubTab("abierto");
      let visibleCount = 0;

      productCards.forEach((card) => {
        const matches = !query || card.dataset.name.includes(query);
        card.hidden = !matches;
        if (matches) visibleCount += 1;
      });

      searchFeedback.textContent = query
        ? `Mostrando ${visibleCount} puesto(s) abierto(s) para "${searchInput.value.trim()}".`
        : "Mostrando todos los puestos abiertos ahora.";
    });

    voiceBtn.addEventListener("click", () => {
      searchInput.value = "Pollo";
      searchFeedback.textContent = '🎤 Voz detectada: "Pollo" — Filtrando puestos abiertos...';
      searchForm.dispatchEvent(new Event("submit"));
    });

    // Interacción IA Segmento 1
    setupWhyToggle("ai-route-why-btn", "ai-route-why-box");

    const aiRouteCard = document.getElementById("ai-route-card");
    const aiEditPanel = document.getElementById("ai-route-edit-panel");

    document.getElementById("ai-route-accept").addEventListener("click", () => {
      addProductToCart("ai-combo", "Combo IA Cena Rápida (Pechuga + Verduras)", 15.0);
    });

    document.getElementById("ai-route-edit").addEventListener("click", () => {
      const isHidden = aiEditPanel.hasAttribute("hidden");
      if (isHidden) {
        aiEditPanel.removeAttribute("hidden");
      } else {
        aiEditPanel.setAttribute("hidden", "");
      }
    });

    document.getElementById("ai-route-confirm-edit").addEventListener("click", () => {
      const item1 = document.getElementById("combo-item-1").checked;
      const item2 = document.getElementById("combo-item-2").checked;
      if (!item1 && !item2) {
        showFeedback("Selecciona al menos un producto del combo antes de añadir.", true);
        return;
      }
      if (item1) addProductToCart("ai-c1", "Pechuga trozada 500g (IA)", 10.0);
      if (item2) addProductToCart("ai-c2", "Verduras picadas para saltear (IA)", 5.0);
      aiEditPanel.setAttribute("hidden", "");
    });

    document.getElementById("ai-route-reject").addEventListener("click", () => {
      aiRouteCard.setAttribute("hidden", "");
      showFeedback("Sugerencia de IA ocultada. Mantienes control total de tu búsqueda.");
    });

    // Botones añadir de tarjetas
    document.querySelectorAll(".add-to-cart-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        addProductToCart(btn.dataset.id, btn.dataset.title, parseFloat(btn.dataset.price));
      });
    });

    // Confirmación de pedido para recoger (Prevención de errores)
    function triggerPickupConfirmation() {
      if (cart.length === 0) {
        showFeedback("Tu lista está vacía. Añade al menos un producto antes de pedir.", true);
        return;
      }
      const totalAmount = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
      openConfirmDialog({
        title: "Confirmar pedido para retiro rápido",
        message: `¿Deseas reservar ${cart.reduce((a, b) => a + b.qty, 0)} producto(s) por S/ ${totalAmount.toFixed(2)} para recoger antes de las 8:00 PM?`,
        acceptLabel: "Sí, reservar ahora",
        onConfirm: () => {
          showFeedback("✔ ¡Pedido reservado! Recógelo en 10 min en el Módulo Retiro Rápido.");
        }
      });
    }

    document.getElementById("footer-pickup-btn").addEventListener("click", triggerPickupConfirmation);
    document.getElementById("confirm-pickup-btn").addEventListener("click", triggerPickupConfirmation);

    document.getElementById("clear-cart-btn").addEventListener("click", () => {
      openConfirmDialog({
        title: "Vaciar lista rápida",
        message: "¿Estás seguro de que deseas eliminar todos los productos de tu pedido?",
        acceptLabel: "Sí, vaciar",
        onConfirm: () => {
          cart = [];
          updateCartUI();
          showFeedback("Lista vaciada correctamente.");
        }
      });
    });

    updateCartUI();
  }

  /* ==========================================================================
     LÓGICA SEGMENTO 2: ADULTOS MAYORES / MODO FÁCIL
     ========================================================================== */
  if (page === "segmento2") {
    let easyCart = [
      { id: "e1", title: "Tomate Italiano (1 kg)", price: 4.5, qty: 1 },
      { id: "e2", title: "Papa Amarilla (1 kg)", price: 6.0, qty: 1 }
    ];

    const feedbackBanner = document.getElementById("easy-feedback-banner");
    const listCountEl = document.getElementById("easy-list-count");
    const footerTotalEl = document.getElementById("easy-footer-total");
    const viewTotalEl = document.getElementById("easy-view-total");
    const easyCartList = document.getElementById("easy-cart-list");

    function updateEasyUI() {
      const totalQty = easyCart.reduce((acc, item) => acc + item.qty, 0);
      const totalAmount = easyCart.reduce((acc, item) => acc + item.price * item.qty, 0);

      listCountEl.textContent = totalQty;
      footerTotalEl.textContent = `S/ ${totalAmount.toFixed(2)}`;
      viewTotalEl.textContent = `S/ ${totalAmount.toFixed(2)}`;

      easyCartList.innerHTML = "";
      if (easyCart.length === 0) {
        const li = document.createElement("li");
        li.className = "cart-item-row";
        li.textContent = "Aún no tienes productos en tu lista.";
        easyCartList.appendChild(li);
        return;
      }

      easyCart.forEach((item) => {
        const li = document.createElement("li");
        li.className = "cart-item-row";
        li.innerHTML = `
          <div>
            <strong>${item.title}</strong>
            <div>Cantidad: ${item.qty} • S/ ${(item.price * item.qty).toFixed(2)}</div>
          </div>
          <button type="button" class="btn btn-danger btn-large" data-easy-remove="${item.id}">
            Quitar
          </button>
        `;
        easyCartList.appendChild(li);
      });

      easyCartList.querySelectorAll("[data-easy-remove]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = easyCart.find((i) => i.id === btn.dataset.easyRemove);
          openConfirmDialog({
            title: "Quitar producto",
            message: `¿Deseas quitar "${target.title}" de tu lista?`,
            acceptLabel: "Sí, quitar",
            onConfirm: () => {
              easyCart = easyCart.filter((i) => i.id !== target.id);
              updateEasyUI();
              feedbackBanner.textContent = `✔ "${target.title}" fue quitado de tu lista.`;
            }
          });
        });
      });
    }

    // Prevención de doble clic accidental con confirmación si ya existe en la lista
    function addEasyProduct(id, title, price) {
      const existing = easyCart.find((item) => item.id === id);
      if (existing) {
        openConfirmDialog({
          title: "Producto ya añadido",
          message: `Ya tienes "${title}" en tu lista (${existing.qty} unidad). ¿Deseas agregar 1 más?`,
          acceptLabel: "Sí, agregar otro",
          onConfirm: () => {
            existing.qty += 1;
            updateEasyUI();
            feedbackBanner.textContent = `✔ ¡Listo! Ahora tienes ${existing.qty} unidades de ${title}.`;
          }
        });
        return;
      }

      easyCart.push({ id, title, price, qty: 1 });
      updateEasyUI();
      feedbackBanner.textContent = `✔ ¡${title} añadido a tu lista!`;
    }

    // Pestañas grandes (1. Elegir Productos / 2. Mi Lista)
    const easyTabs = document.querySelectorAll(".easy-tab");
    const viewProductos = document.getElementById("easy-view-productos");
    const viewLista = document.getElementById("easy-view-lista");

    easyTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.easytab;
        easyTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-pressed", String(active));
        });

        if (target === "lista") {
          viewProductos.setAttribute("hidden", "");
          viewLista.removeAttribute("hidden");
        } else {
          viewLista.setAttribute("hidden", "");
          viewProductos.removeAttribute("hidden");
        }
      });
    });

    // Interacción IA Segmento 2: Asistente por Voz (VUI) con alternativa de texto
    setupWhyToggle("vui-why-btn", "vui-why-box");

    const micBtn = document.getElementById("vui-mic-btn");
    const transcriptText = document.getElementById("vui-transcript-text");
    const textInput = document.getElementById("vui-text-input");
    const textSubmitBtn = document.getElementById("vui-text-submit");

    let pendingVoiceItem = {
      id: "e2",
      title: "Papa Amarilla (1 kg)",
      price: 6.0
    };

    const voiceSamples = [
      { id: "e2", title: "Papa Amarilla (1 kg)", price: 6.0 },
      { id: "e1", title: "Tomate Italiano (1 kg)", price: 4.5 },
      { id: "e3", title: "Pechuga de Pollo (1 kg)", price: 14.0 }
    ];
    let sampleIndex = 0;

    micBtn.addEventListener("click", () => {
      micBtn.classList.add("is-listening");
      transcriptText.innerHTML = "🎙️ Escuchando tu voz...";

      setTimeout(() => {
        micBtn.classList.remove("is-listening");
        sampleIndex = (sampleIndex + 1) % voiceSamples.length;
        pendingVoiceItem = voiceSamples[sampleIndex];
        transcriptText.innerHTML = `"Escuché: <strong>${pendingVoiceItem.title} (S/ ${pendingVoiceItem.price.toFixed(2)})</strong>"`;
      }, 650);
    });

    textSubmitBtn.addEventListener("click", () => {
      const typed = textInput.value.trim();
      if (!typed) {
        feedbackBanner.textContent = "Por favor escribe o dicta el producto que deseas.";
        return;
      }
      pendingVoiceItem = {
        id: `custom-${Date.now()}`,
        title: typed,
        price: 5.0
      };
      transcriptText.innerHTML = `"Texto recibido: <strong>${pendingVoiceItem.title} (S/ 5.00 est.)</strong>"`;
      textInput.value = "";
    });

    document.getElementById("vui-accept-btn").addEventListener("click", () => {
      if (!pendingVoiceItem) {
        feedbackBanner.textContent = "Toca el botón naranja del micrófono para dictar un producto.";
        return;
      }
      addEasyProduct(pendingVoiceItem.id, pendingVoiceItem.title, pendingVoiceItem.price);
    });

    document.getElementById("vui-reject-btn").addEventListener("click", () => {
      pendingVoiceItem = null;
      transcriptText.textContent = "Dictado cancelado. Toca el micrófono cuando quieras intentar de nuevo.";
      feedbackBanner.textContent = "Dictado cancelado. No se añadió nada a tu lista.";
    });

    // Botones grandes "+ AÑADIR"
    document.querySelectorAll(".easy-add-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        addEasyProduct(btn.dataset.id, btn.dataset.title, parseFloat(btn.dataset.price));
      });
    });

    // Botón Ayuda directa
    document.getElementById("easy-help-btn").addEventListener("click", () => {
      openConfirmDialog({
        title: "Asistencia telefónica gratuita",
        message: "¿Deseas que un operador del mercado te llame ahora para tomar tu pedido por teléfono?",
        acceptLabel: "Sí, solicitar llamada",
        onConfirm: () => {
          feedbackBanner.textContent = "📞 ¡Solicitud enviada! Un operador te llamará en menos de 2 minutos.";
        }
      });
    });

    // Compra como invitado sin registro
    function triggerGuestOrder() {
      if (easyCart.length === 0) {
        feedbackBanner.textContent = "Tu lista está vacía. Añade al menos un producto primero.";
        return;
      }
      const totalAmount = easyCart.reduce((acc, item) => acc + item.price * item.qty, 0);
      openConfirmDialog({
        title: "Confirmar pedido sin registro",
        message: `Enviar pedido de ${easyCart.reduce((a, b) => a + b.qty, 0)} producto(s) por S/ ${totalAmount.toFixed(2)}. No necesitas crear cuenta ni contraseña.`,
        acceptLabel: "Confirmar pedido",
        onConfirm: () => {
          feedbackBanner.textContent = "✔ ¡Pedido confirmado sin registro! Código de entrega: #MV-408.";
        }
      });
    }

    document.getElementById("easy-footer-order-btn").addEventListener("click", triggerGuestOrder);
    document.getElementById("easy-guest-checkout-btn").addEventListener("click", triggerGuestOrder);

    updateEasyUI();
  }

  /* ==========================================================================
     LÓGICA SEGMENTO 3: VECINOS PLANIFICADORES
     ========================================================================== */
  if (page === "segmento3") {
    setupWhyToggle("ai-planner-why-btn", "ai-planner-why-box");

    const budgetSlider = document.getElementById("budget-slider");
    const budgetOutput = document.getElementById("budget-output");
    const menuSelect = document.getElementById("menu-type-select");
    const generatedItemsEl = document.getElementById("ai-generated-items");
    const plannerTotalEl = document.getElementById("ai-planner-total");
    const plannerSavingEl = document.getElementById("ai-planner-saving");
    const saveBtnTotalEl = document.getElementById("save-btn-total");
    const plannerFeedback = document.getElementById("planner-feedback");

    const catalogsByMenu = {
      familiar: [
        { name: "Verduras variadas de estación (2 kg)", price: 12 },
        { name: "Fruta fresca de temporada (2 kg)", price: 10 },
        { name: "Quinua orgánica + menestras (1 kg)", price: 12 },
        { name: "Queso fresco artesanal (500 g)", price: 13 }
      ],
      saludable: [
        { name: "Mix hojas verdes y palta fuerte", price: 14 },
        { name: "Arándanos y fresas de valle (1 kg)", price: 13 },
        { name: "Filete de trucha andina (500 g)", price: 15 },
        { name: "Camote morado y choclo tierno", price: 8 }
      ],
      criollo: [
        { name: "Papa amarilla y ají amarillo fresco", price: 11 },
        { name: "Pechuga de corral (1 kg)", price: 15 },
        { name: "Cebolla roja, tomate y culantro", price: 9 },
        { name: "Chicha morada natural (maíz + piña)", price: 10 }
      ]
    };

    const alternativeItems = [
      { name: "Huevo de corral (15 unid.)", price: 11 },
      { name: "Palta Hass madura (1 kg)", price: 9 },
      { name: "Miel de abeja pura (500 g)", price: 14 }
    ];

    let currentList = [];
    let altCursor = 0;

    function rebuildListFromControls() {
      const maxBudget = parseInt(budgetSlider.value, 10);
      const selectedMenu = menuSelect.value;
      const basePool = catalogsByMenu[selectedMenu] || catalogsByMenu.familiar;

      budgetOutput.textContent = `S/ ${maxBudget.toFixed(2)}`;

      let runningSum = 0;
      const selected = [];
      for (const item of basePool) {
        if (runningSum + item.price <= maxBudget) {
          selected.push({ ...item });
          runningSum += item.price;
        }
      }

      if (selected.length === 0) {
        selected.push({ name: "Canasta básica verduras de estación", price: maxBudget });
      }

      currentList = selected;
      renderGeneratedList();
    }

    function renderGeneratedList() {
      const maxBudget = parseInt(budgetSlider.value, 10);
      generatedItemsEl.innerHTML = "";
      let total = 0;

      currentList.forEach((item) => {
        total += item.price;
        const li = document.createElement("li");
        li.textContent = `${item.name} — S/ ${item.price.toFixed(2)}`;
        generatedItemsEl.appendChild(li);
      });

      const saving = Math.max(0, maxBudget - total);
      plannerTotalEl.textContent = `S/ ${total.toFixed(2)}`;
      plannerSavingEl.textContent = `Ahorras S/ ${saving.toFixed(2)}`;
      saveBtnTotalEl.textContent = `S/ ${total}`;
    }

    budgetSlider.addEventListener("input", rebuildListFromControls);
    menuSelect.addEventListener("change", rebuildListFromControls);

    // Control del usuario: intercambiar un producto de la lista IA
    document.getElementById("ai-swap-item-btn").addEventListener("click", () => {
      if (currentList.length === 0) return;
      const replacement = alternativeItems[altCursor % alternativeItems.length];
      altCursor += 1;
      currentList[currentList.length - 1] = { ...replacement };
      renderGeneratedList();
      plannerFeedback.textContent = `🔄 Producto reemplazado por "${replacement.name}".`;
      plannerFeedback.removeAttribute("hidden");
    });

    document.getElementById("ai-reset-list-btn").addEventListener("click", () => {
      rebuildListFromControls();
      plannerFeedback.textContent = "Lista restaurada según tu presupuesto y menú elegido.";
      plannerFeedback.removeAttribute("hidden");
    });

    document.getElementById("ai-save-list-btn").addEventListener("click", () => {
      plannerFeedback.textContent = "✔ Lista guardada con sello de vigencia (válida hoy hasta 2:00 PM).";
      plannerFeedback.removeAttribute("hidden");
    });

    // Chips de filtro de feria
    const filterChips = document.querySelectorAll(".chip");
    const fairDistanceText = document.getElementById("fair-distance-text");
    const filterMessages = {
      cercania: "📍 A 600 m de tu ubicación • Av. La Marina cdra. 24 (Más cercana)",
      presupuesto: "💰 Rango promedio de canasta familiar: S/ 35 – S/ 55 (Económica)",
      ofertas: "🏷️ 12 puestos con ofertas de temporada vigentes hoy hasta 2:00 PM"
    };

    filterChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        filterChips.forEach((c) => {
          const active = c === chip;
          c.classList.toggle("is-active", active);
          c.setAttribute("aria-pressed", String(active));
        });
        fairDistanceText.textContent = filterMessages[chip.dataset.filter];
      });
    });

    // Ver / Cerrar Mapa de puestos
    const mapPanel = document.getElementById("fair-map-panel");
    document.getElementById("toggle-map-btn").addEventListener("click", () => {
      const isHidden = mapPanel.hasAttribute("hidden");
      if (isHidden) {
        mapPanel.removeAttribute("hidden");
        mapPanel.scrollIntoView({ behavior: "smooth" });
      } else {
        mapPanel.setAttribute("hidden", "");
      }
    });

    document.getElementById("close-map-btn").addEventListener("click", () => {
      mapPanel.setAttribute("hidden", "");
    });

    // Compartir lista con sello de vigencia automático (Prevención de errores)
    document.getElementById("share-list-btn").addEventListener("click", () => {
      const summaryLines = currentList.map((i) => `• ${i.name} (S/ ${i.price})`).join(" | ");
      openConfirmDialog({
        title: "Compartir lista con vigencia",
        message: `Se incluirá automáticamente el aviso "Vigente hoy hasta 2:00 PM — Feria San Miguel" para evitar precios caducados al reenviar: ${summaryLines}`,
        acceptLabel: "Copiar enlace vigente",
        onConfirm: () => {
          plannerFeedback.textContent = "📤 ¡Lista copiada con sello de vigencia! Lista para enviar por mensajería.";
          plannerFeedback.removeAttribute("hidden");
        }
      });
    });

    rebuildListFromControls();
  }
});