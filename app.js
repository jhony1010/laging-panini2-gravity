document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================================================
    // 1. CAROUSEL / GALERÍA DE DETALLES
    // ==========================================================================
    const track = document.getElementById('carousel-track');
    const slides = Array.from(track.children);
    const nextButton = document.getElementById('next-btn');
    const prevButton = document.getElementById('prev-btn');
    const dotsNav = document.getElementById('carousel-nav');
    const dots = Array.from(dotsNav.children);
    
    let currentSlideIndex = 0;

    const updateSlidePosition = (targetIndex) => {
        // Remover clase actual de slides y dots
        slides[currentSlideIndex].classList.remove('current-slide');
        dots[currentSlideIndex].classList.remove('current-slide');
        
        // Asignar al nuevo slide
        slides[targetIndex].classList.add('current-slide');
        dots[targetIndex].classList.add('current-slide');
        
        currentSlideIndex = targetIndex;
        
        // Ocultar/Mostrar botones de control si es necesario
        if (currentSlideIndex === 0) {
            prevButton.classList.add('is-hidden');
            nextButton.classList.remove('is-hidden');
        } else if (currentSlideIndex === slides.length - 1) {
            prevButton.classList.remove('is-hidden');
            nextButton.classList.add('is-hidden');
        } else {
            prevButton.classList.remove('is-hidden');
            nextButton.classList.remove('is-hidden');
        }
    };

    // Evento botón derecho
    nextButton.addEventListener('click', () => {
        if (currentSlideIndex < slides.length - 1) {
            updateSlidePosition(currentSlideIndex + 1);
        }
    });

    // Evento botón izquierdo
    prevButton.addEventListener('click', () => {
        if (currentSlideIndex > 0) {
            updateSlidePosition(currentSlideIndex - 1);
        }
    });

    // Evento clicks en indicadores (dots)
    dotsNav.addEventListener('click', e => {
        const targetDot = e.target.closest('button');
        if (!targetDot) return;
        
        const targetIndex = dots.indexOf(targetDot);
        updateSlidePosition(targetIndex);
    });

    // Soporte para gestos táctiles (Swipe) en móvil
    let touchStartX = 0;
    let touchEndX = 0;

    track.addEventListener('touchstart', e => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    track.addEventListener('touchend', e => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    const handleSwipe = () => {
        const threshold = 50; // Pixeles mínimos para registrar swipe
        if (touchStartX - touchEndX > threshold) {
            // Swipe Izquierda -> Siguiente slide
            if (currentSlideIndex < slides.length - 1) {
                updateSlidePosition(currentSlideIndex + 1);
            }
        } else if (touchEndX - touchStartX > threshold) {
            // Swipe Derecha -> Anterior slide
            if (currentSlideIndex > 0) {
                updateSlidePosition(currentSlideIndex - 1);
            }
        }
    };


    // ==========================================================================
    // 2. CONTADOR REGRESIVO (URGENCIA)
    // ==========================================================================
    // Cuenta regresiva persistente por sesión (2 horas, 45 minutos y 18 segundos)
    const countdownHours = 2;
    const countdownMinutes = 45;
    const countdownSeconds = 18;
    
    let targetTime;
    
    // Guardar en sessionStorage para que no se reinicie si el usuario recarga la página
    if (sessionStorage.getItem('countdown_target')) {
        targetTime = parseInt(sessionStorage.getItem('countdown_target'), 10);
    } else {
        const now = new Date().getTime();
        const durationMs = ((countdownHours * 60 * 60) + (countdownMinutes * 60) + countdownSeconds) * 1000;
        targetTime = now + durationMs;
        sessionStorage.setItem('countdown_target', targetTime);
    }

    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');

    const updateTimer = () => {
        const now = new Date().getTime();
        let difference = targetTime - now;

        if (difference <= 0) {
            // Si llega a cero, reiniciamos la oferta para mantener la urgencia (estrategia de neuroventas)
            const durationMs = ((countdownHours * 60 * 60) + (countdownMinutes * 60) + countdownSeconds) * 1000;
            targetTime = now + durationMs;
            sessionStorage.setItem('countdown_target', targetTime);
            difference = durationMs;
        }

        const hrs = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((difference % (1000 * 60)) / 1000);

        hoursEl.textContent = String(hrs).padStart(2, '0');
        minutesEl.textContent = String(mins).padStart(2, '0');
        secondsEl.textContent = String(secs).padStart(2, '0');
    };

    updateTimer();
    const timerInterval = setInterval(updateTimer, 1000);


    // ==========================================================================
    // 3. BARRA DE STOCK DINÁMICA
    // ==========================================================================
    let currentStock = 14;
    const minStock = 3;
    const tickerStockNum = document.getElementById('ticker-stock-num');
    const badgeStockText = document.getElementById('badge-stock-text');
    const stockProgressNum = document.getElementById('stock-progress-num');
    const stockBarFill = document.getElementById('stock-bar-fill');

    const updateStockUI = () => {
        // Actualizar números en pantalla
        tickerStockNum.textContent = currentStock;
        badgeStockText.textContent = `Quedan ${currentStock} und.`;
        stockProgressNum.textContent = currentStock;
        
        // Calcular porcentaje de barra de progreso (tomando 100 unidades como máximo inicial)
        const percent = (currentStock / 100) * 100;
        stockBarFill.style.width = `${percent}%`;
        
        // Si el stock llega a un nivel crítico (ej. menor a 5), cambiar color de la barra
        if (currentStock <= 5) {
            stockBarFill.style.background = 'linear-gradient(90deg, #D61E1E, #F36A12)';
        }
    };

    // Disminuir stock aleatoriamente cada 45 a 90 segundos para simular compras
    const simulateSales = () => {
        if (currentStock > minStock) {
            currentStock--;
            updateStockUI();
            
            // Programar el siguiente decremento con tiempo aleatorio
            const nextSaleDelay = Math.floor(Math.random() * (90000 - 45000 + 1)) + 45000;
            setTimeout(simulateSales, nextSaleDelay);
        }
    };

    updateStockUI();
    // Programar la primera compra simulada a los 30 segundos
    setTimeout(simulateSales, 30000);


    // ==========================================================================
    // 4. ACORDEÓN DE PREGUNTAS FRECUENTES (FAQ)
    // ==========================================================================
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const questionBtn = item.querySelector('.faq-question');
        
        questionBtn.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            
            // Cerrar todos los acordeones abiertos
            faqItems.forEach(innerItem => {
                innerItem.classList.remove('active');
                innerItem.querySelector('.faq-answer').style.maxHeight = null;
            });
            
            // Si el actual no estaba activo, abrirlo
            if (!isActive) {
                item.classList.add('active');
                const answer = item.querySelector('.faq-answer');
                // Asignar el scrollHeight para una animación fluida
                answer.style.maxHeight = answer.scrollHeight + "px";
            }
        });
    });


    // ==========================================================================
    // 5. STICKY BOTTOM BUTTON (MÓVIL)
    // ==========================================================================
    const mobileStickyBar = document.getElementById('mobile-sticky-bar');
    const heroSection = document.getElementById('hero');

    window.addEventListener('scroll', () => {
        // En móviles, mostrar el botón si se ha desplazado más allá del Hero
        if (window.innerWidth <= 992) {
            const heroHeight = heroSection.offsetHeight;
            const scrollPos = window.scrollY;
            
            if (scrollPos > heroHeight - 100) {
                mobileStickyBar.classList.add('visible');
            } else {
                mobileStickyBar.classList.remove('visible');
            }
        } else {
            mobileStickyBar.classList.remove('visible');
        }
    });


    // ==========================================================================
    // 6. MODAL CHECKOUT RÁPIDO & CALCULADORA DE PRECIOS
    // ==========================================================================
    const checkoutModal = document.getElementById('checkout-modal');
    const closeCheckoutBtn = document.getElementById('close-modal-btn');
    const triggerButtons = document.querySelectorAll('.btn-trigger-modal');
    
    const qtySelect = document.getElementById('product-qty');
    const summarySubtotal = document.getElementById('summary-subtotal');
    const summaryShipping = document.getElementById('summary-shipping');
    const summaryTotal = document.getElementById('summary-total');
    
    const unitPrice = 140000;
    const standardShippingPrice = 12000;

    // Función para calcular precios del modal
    const calculatePrices = () => {
        const qty = parseInt(qtySelect.value, 10);
        const subtotal = qty * unitPrice;
        
        let shipping = 0;
        if (qty === 1) {
            shipping = standardShippingPrice;
            summaryShipping.textContent = `$${shipping.toLocaleString('es-CO')} COP`;
            summaryShipping.classList.remove('shipping-free');
        } else {
            // Envío gratis para 2 o más unidades
            shipping = 0;
            summaryShipping.textContent = '¡GRATIS!';
            summaryShipping.classList.add('shipping-free');
        }
        
        const total = subtotal + shipping;
        
        summarySubtotal.textContent = `$${subtotal.toLocaleString('es-CO')} COP`;
        summaryTotal.textContent = `$${total.toLocaleString('es-CO')} COP`;
        
        return { qty, subtotal, shipping, total };
    };

    // Cambiar precios en tiempo real cuando el usuario cambia cantidad
    qtySelect.addEventListener('change', calculatePrices);

    // Abrir Modal
    triggerButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            checkoutModal.classList.add('active');
            
            // Verificar si el botón tiene una cantidad específica asignada (ej: combo de 2 unidades)
            const preselectedQty = btn.getAttribute('data-quantity');
            if (preselectedQty) {
                qtySelect.value = preselectedQty;
            }
            
            calculatePrices();
        });
    });

    // Cerrar Modal al dar click en X
    closeCheckoutBtn.addEventListener('click', () => {
        checkoutModal.classList.remove('active');
    });

    // Cerrar Modal al dar click fuera del recuadro
    checkoutModal.addEventListener('click', (e) => {
        if (e.target === checkoutModal) {
            checkoutModal.classList.remove('active');
        }
    });


    // ==========================================================================
    // 7. FORMULARIO DE CHECKOUT (WHATSAPP E INFORMACIÓN DE PAGOS)
    // ==========================================================================
    const checkoutForm = document.getElementById('checkout-form');
    const successModal = document.getElementById('success-modal');
    const closeSuccessBtn = document.getElementById('close-success-btn');
    const successWhatsappBtn = document.getElementById('success-whatsapp-btn');
    const bankDetailsDisplay = document.getElementById('bank-details-display');

    // Cambiar este número por el número real del vendedor
    const WHATSAPP_PHONE = '573123456789'; // Formato internacional (57 para Colombia)

    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const { qty, total, shipping } = calculatePrices();
        
        const name = document.getElementById('customer-name').value.trim();
        const phone = document.getElementById('customer-phone').value.trim();
        const city = document.getElementById('customer-city').value.trim();
        const address = document.getElementById('customer-address').value.trim();
        const paymentMethod = document.getElementById('payment-method').value;

        // Convertir el medio de pago a texto amigable
        let paymentFriendly = '';
        let paymentInstructions = '';
        
        switch (paymentMethod) {
            case 'nequi':
                paymentFriendly = 'Nequi (Pago Móvil)';
                paymentInstructions = `Transfiere <strong>$${total.toLocaleString('es-CO')} COP</strong> al celular Nequi:<br><strong>📲 312 345 6789</strong><br>A nombre de: <em>Distribuidor Panini Colombia</em>`;
                break;
            case 'daviplata':
                paymentFriendly = 'Daviplata (Pago Móvil)';
                paymentInstructions = `Transfiere <strong>$${total.toLocaleString('es-CO')} COP</strong> a la cuenta Daviplata:<br><strong>📲 312 345 6789</strong><br>A nombre de: <em>Distribuidor Panini Colombia</em>`;
                break;
            case 'bancolombia':
                paymentFriendly = 'Transferencia Bancolombia';
                paymentInstructions = `Transfiere <strong>$${total.toLocaleString('es-CO')} COP</strong> a la Cuenta de Ahorros Bancolombia:<br><strong>🏦 Nro: 123-456789-01</strong><br>A nombre de: <em>Distribuidor Panini Colombia (NIT 123456-9)</em>`;
                break;
            case 'wompi':
                paymentFriendly = 'Tarjeta de Crédito / PSE (vía Wompi)';
                paymentInstructions = `Te enviaremos un enlace de pago seguro de Wompi de manera inmediata a tu WhatsApp.<br>Total a pagar: <strong>$${total.toLocaleString('es-CO')} COP</strong>`;
                break;
            case 'contraentrega':
                paymentFriendly = 'Efectivo Contra Entrega';
                paymentInstructions = `Recibirás tu pedido en la dirección suministrada y realizarás el pago de <strong>$${total.toLocaleString('es-CO')} COP</strong> en efectivo directamente al mensajero.`;
                break;
        }

        // Renderizar instrucciones de banco en el modal de éxito
        bankDetailsDisplay.innerHTML = `
            <p><strong>Método de pago:</strong> ${paymentFriendly}</p>
            <div style="margin-top: 10px; padding: 12px; background-color: #FFF; border-radius: 6px; border: 1px solid #E3E8EE; font-size: 0.95rem;">
                ${paymentInstructions}
            </div>
            <p style="margin-top: 10px; font-size: 0.8rem; color: #666;">* Por favor, guarda el comprobante de pago para enviárnoslo por WhatsApp.</p>
        `;

        // Crear mensaje codificado para WhatsApp
        const shippingText = shipping === 0 ? '¡ENVÍO GRATIS! 🚚' : `$${shipping.toLocaleString('es-CO')} COP 🚚`;
        const waText = `Hola! Quiero confirmar mi pedido del Álbum Panini Tapa Dura 2026 🏆\n\n*Detalles del pedido:*\n- *Cantidad:* ${qty} Álbum(es) Tapa Dura\n- *Cliente:* ${name}\n- *Celular:* ${phone}\n- *Ciudad/Municipio:* ${city}\n- *Dirección:* ${address}\n- *Medio de pago preferido:* ${paymentFriendly}\n\n*Total a pagar:* $${total.toLocaleString('es-CO')} COP (Envío: ${shippingText})\n\nQuedo atento para finalizar el despacho de mi pedido. ¡Muchas gracias!`;
        const waUrl = `https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(waText)}`;

        // Asignar URL al botón de WhatsApp del modal de éxito
        successWhatsappBtn.href = waUrl;

        // Ocultar modal de checkout y mostrar modal de éxito
        checkoutModal.classList.remove('active');
        successModal.classList.add('active');
        
        // Opcional: limpiar formulario
        checkoutForm.reset();
    });

    // Cerrar modal de éxito
    closeSuccessBtn.addEventListener('click', () => {
        successModal.classList.remove('active');
    });

    // Cerrar modal de éxito al dar click afuera
    successModal.addEventListener('click', (e) => {
        if (e.target === successModal) {
            successModal.classList.remove('active');
        }
    });

});
