// Budget Control App - JavaScript

class BudgetApp {
  constructor() {
    this.expenses = [];
    this.monthlyBudget = 5000;
    this.activeTab = 'dashboard';
    this.currentMonth = new Date();
    this.modalCallback = null;
    this.init();
  }

  init() {
    this.loadData();
    this.setupEventListeners();
    this.updateDashboard();
    this.initLucideIcons();
  }

  initLucideIcons() {
    // Initialize Lucide icons
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }

  loadData() {
    // Load expenses from localStorage
    const savedExpenses = localStorage.getItem('budgetExpenses');
    const savedBudget = localStorage.getItem('monthlyBudget');

    if (savedExpenses) {
      this.expenses = JSON.parse(savedExpenses);
    } else {
      // Sample data
      this.expenses = [
        { id: 1, description: 'Supermercado', amount: 450, category: 'Alimentação', date: '2024-01-15' },
        { id: 2, description: 'Gasolina', amount: 280, category: 'Transporte', date: '2024-01-14' },
        { id: 3, description: 'Netflix', amount: 45, category: 'Entretenimento', date: '2024-01-13' },
        { id: 4, description: 'Farmácia', amount: 120, category: 'Saúde', date: '2024-01-12' },
        { id: 5, description: 'Restaurante', amount: 180, category: 'Alimentação', date: '2024-01-11' },
        { id: 6, description: 'Uber', amount: 35, category: 'Transporte', date: '2024-01-10' },
        { id: 7, description: 'Academia', amount: 150, category: 'Saúde', date: '2024-01-09' },
        { id: 8, description: 'Cinema', amount: 60, category: 'Entretenimento', date: '2024-01-08' },
        { id: 9, description: 'Padaria', amount: 25, category: 'Alimentação', date: '2024-01-07' },
        { id: 10, description: 'Livros', amount: 85, category: 'Educação', date: '2024-01-06' },
        { id: 11, description: 'Café', amount: 15, category: 'Alimentação', date: '2024-01-05' },
        { id: 12, description: 'Spotify', amount: 20, category: 'Entretenimento', date: '2024-01-04' }
      ];
      this.saveExpenses();
    }

    if (savedBudget) {
      this.monthlyBudget = parseFloat(savedBudget);
    } else {
      this.saveBudget();
    }
  }

  saveExpenses() {
    localStorage.setItem('budgetExpenses', JSON.stringify(this.expenses));
  }

  saveBudget() {
    localStorage.setItem('monthlyBudget', this.monthlyBudget.toString());
  }

  setupEventListeners() {
    // Tab navigation with touch support
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const tab = e.currentTarget.dataset.tab;
        this.switchTab(tab);
      });
      
      // Add touch feedback
      btn.addEventListener('touchstart', (e) => {
        e.currentTarget.style.transform = 'scale(0.95)';
      });
      
      btn.addEventListener('touchend', (e) => {
        setTimeout(() => {
          e.currentTarget.style.transform = '';
        }, 150);
      });
    });

    // Expense form
    document.getElementById('expense-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this.addExpense();
    });

    // Edit budget button
    document.getElementById('edit-budget-btn').addEventListener('click', () => {
      this.editBudget();
    });

    // Toast close button
    document.getElementById('toast-close').addEventListener('click', () => {
      this.hideToast();
    });

    // Modal events
    document.getElementById('modal-close').addEventListener('click', () => {
      this.hideModal();
    });

    document.getElementById('modal-cancel').addEventListener('click', () => {
      this.hideModal();
    });

    document.getElementById('modal-confirm').addEventListener('click', () => {
      if (this.modalCallback) {
        this.modalCallback();
      }
    });

    document.getElementById('modal-overlay').addEventListener('click', (e) => {
      if (e.target === document.getElementById('modal-overlay')) {
        this.hideModal();
      }
    });

    // Monthly navigation
    document.getElementById('prev-month').addEventListener('click', () => {
      this.changeMonth(-1);
    });

    document.getElementById('next-month').addEventListener('click', () => {
      this.changeMonth(1);
    });

    // Export Excel button
    document.getElementById('export-excel-btn').addEventListener('click', () => {
      this.exportToExcel();
    });

    // Prevent zoom on double tap for iOS
    let lastTouchEnd = 0;
    document.addEventListener('touchend', function (event) {
      const now = (new Date()).getTime();
      if (now - lastTouchEnd <= 300) {
        event.preventDefault();
      }
      lastTouchEnd = now;
    }, false);

    // Add swipe gesture for tab navigation (mobile)
    let startX, startY, distX, distY;
    const threshold = 50;
    
    document.addEventListener('touchstart', (e) => {
      const touch = e.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
    });

    document.addEventListener('touchend', (e) => {
      if (!startX || !startY) return;
      
      const touch = e.changedTouches[0];
      distX = touch.clientX - startX;
      distY = touch.clientY - startY;
      
      if (Math.abs(distX) > Math.abs(distY) && Math.abs(distX) > threshold) {
        if (distX > 0) {
          this.navigateTabs(-1); // Swipe right - previous tab
        } else {
          this.navigateTabs(1);  // Swipe left - next tab
        }
      }
      
      startX = null;
      startY = null;
    });

    // Handle window resize for responsive charts
    window.addEventListener('resize', () => {
      clearTimeout(this.resizeTimeout);
      this.resizeTimeout = setTimeout(() => {
        if (this.activeTab === 'charts') {
          this.updateCharts();
        }
      }, 250);
    });

    // Handle orientation change for mobile
    window.addEventListener('orientationchange', () => {
      setTimeout(() => {
        if (this.activeTab === 'charts') {
          this.updateCharts();
        }
        this.updateDashboard();
      }, 500);
    });
  }

  switchTab(tabName) {
    // Update active tab
    this.activeTab = tabName;

    // Update navigation buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(tab => {
      tab.classList.remove('active');
    });
    document.getElementById(`${tabName}-tab`).classList.add('active');

    // Update specific tab content
    if (tabName === 'dashboard') {
      this.updateDashboard();
    } else if (tabName === 'charts') {
      this.updateCharts();
    } else if (tabName === 'monthly') {
      this.updateMonthlyView();
    }

    // Reinitialize icons after tab switch
    setTimeout(() => {
      this.initLucideIcons();
    }, 100);
  }

  addExpense() {
    const descriptionField = document.getElementById('expense-description');
    const amountField = document.getElementById('expense-amount');
    const categoryField = document.getElementById('expense-category');
    const submitBtn = document.querySelector('#expense-form button[type="submit"]');
    
    const description = descriptionField.value.trim();
    const amount = parseFloat(amountField.value);
    const category = categoryField.value;

    if (!description || !amount || amount <= 0) {
      this.showToast('Por favor, preencha todos os campos corretamente', 'error');
      
      // Highlight invalid fields
      if (!description) {
        descriptionField.style.border = '2px solid #ef4444';
        setTimeout(() => {
          descriptionField.style.border = '';
        }, 2000);
      }
      
      if (!amount || amount <= 0) {
        amountField.style.border = '2px solid #ef4444';
        setTimeout(() => {
          amountField.style.border = '';
        }, 2000);
      }
      
      return;
    }

    // Show loading state
    this.showLoading(submitBtn);
    submitBtn.innerHTML = '<i data-lucide="loader-2"></i> Adicionando...';
    
    // Simulate processing delay for better UX
    setTimeout(() => {
      const newExpense = {
        id: Date.now(),
        description,
        amount,
        category,
        date: new Date().toISOString().split('T')[0]
      };

      this.expenses.push(newExpense);
      this.saveExpenses();

      // Clear form with animation
      document.getElementById('expense-form').reset();

      // Show success message
      this.showToast(`💰 Gasto de R$ ${amount.toFixed(2)} adicionado!`, 'success');

      // Update dashboard if it's active
      if (this.activeTab === 'dashboard') {
        this.updateDashboard();
      }
      
      // Reset button
      this.hideLoading(submitBtn);
      submitBtn.innerHTML = '<i data-lucide="plus-circle"></i> Adicionar Gasto';
      
      // Reinitialize icons
      setTimeout(() => {
        this.initLucideIcons();
      }, 100);
      
      // Auto switch to dashboard to see the result (mobile UX)
      if (window.innerWidth < 768) {
        setTimeout(() => {
          this.switchTab('dashboard');
        }, 1500);
      }
    }, 500);
  }

  deleteExpense(id) {
    this.expenses = this.expenses.filter(expense => expense.id !== id);
    this.saveExpenses();
    this.updateDashboard();
    this.showToast('Gasto removido com sucesso!', 'success');
  }

  editBudget() {
    const currentBudget = this.monthlyBudget.toFixed(2);
    
    this.showModal(
      '💰 Editar Orçamento Mensal',
      `
        <label class="modal-label">Valor do orçamento mensal:</label>
        <input type="number" id="budget-input" class="modal-input" 
               value="${currentBudget}" step="0.01" min="0" 
               placeholder="Ex: 5000.00">
        <p class="text-sm text-gray-600 mt-2">
          Digite o valor total que você pretende gastar por mês.
        </p>
      `,
      () => {
        const input = document.getElementById('budget-input');
        const newBudget = parseFloat(input.value);
        
        if (!newBudget || newBudget <= 0) {
          this.showToast('Por favor, digite um valor válido', 'error');
          return;
        }
        
        const oldBudget = this.monthlyBudget;
        this.monthlyBudget = newBudget;
        this.saveBudget();
        this.updateDashboard();
        
        const difference = this.monthlyBudget - oldBudget;
        const changeText = difference > 0 ? 
          `↗️ Aumentado em R$ ${difference.toFixed(2)}` : 
          `↘️ Reduzido em R$ ${Math.abs(difference).toFixed(2)}`;
          
        this.showToast(`💰 Orçamento atualizado! ${changeText}`, 'success');
        this.hideModal();
      }
    );
    
    // Focus on input after modal shows
    setTimeout(() => {
      const input = document.getElementById('budget-input');
      if (input) {
        input.focus();
        input.select();
      }
    }, 300);
  }

  updateDashboard() {
    const totalExpenses = this.expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const remainingBudget = this.monthlyBudget - totalExpenses;
    const budgetPercentage = (totalExpenses / this.monthlyBudget) * 100;

    // Update budget overview
    document.getElementById('monthly-budget').textContent = `R$ ${this.monthlyBudget.toFixed(2)}`;
    document.getElementById('total-expenses').textContent = `R$ ${totalExpenses.toFixed(2)}`;
    document.getElementById('remaining-budget').textContent = `R$ ${remainingBudget.toFixed(2)}`;

    // Update remaining budget color and icon
    const remainingElement = document.getElementById('remaining-budget');
    const remainingIcon = document.getElementById('remaining-icon');
    if (remainingBudget >= 0) {
      remainingElement.className = 'text-2xl font-bold text-green-300';
      remainingIcon.setAttribute('data-lucide', 'trending-up');
      remainingIcon.className = 'text-green-300';
    } else {
      remainingElement.className = 'text-2xl font-bold text-red-300';
      remainingIcon.setAttribute('data-lucide', 'trending-down');
      remainingIcon.className = 'text-red-300';
    }

    // Update progress bar
    const progressBar = document.getElementById('budget-progress');
    const progressPercentage = Math.min(budgetPercentage, 100);
    progressBar.style.width = `${progressPercentage}%`;

    // Update progress bar color
    if (budgetPercentage > 100) {
      progressBar.className = 'h-4 rounded-full progress-red transition-all duration-1000';
    } else if (budgetPercentage > 80) {
      progressBar.className = 'h-4 rounded-full progress-yellow transition-all duration-1000';
    } else {
      progressBar.className = 'h-4 rounded-full progress-green transition-all duration-1000';
    }

    // Update budget percentage text
    document.getElementById('budget-percentage').textContent = `${budgetPercentage.toFixed(1)}% do orçamento utilizado`;

    // Update category summary
    this.updateCategorySummary();

    // Update recent expenses
    this.updateRecentExpenses();

    // Reinitialize icons
    setTimeout(() => {
      this.initLucideIcons();
    }, 100);
  }

  updateCategorySummary() {
    const categoryTotals = this.expenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {});

    const container = document.getElementById('category-summary');
    container.innerHTML = '';

    Object.entries(categoryTotals).forEach(([category, amount]) => {
      const categoryClass = this.getCategoryClass(category);
      const categoryDiv = document.createElement('div');
      categoryDiv.className = 'glass rounded-2xl p-4';
      categoryDiv.innerHTML = `
        <div class="w-full h-2 ${categoryClass} rounded-full mb-2"></div>
        <h4 class="font-medium text-white">${category}</h4>
        <p class="text-xl font-bold text-white">R$ ${amount.toFixed(2)}</p>
      `;
      container.appendChild(categoryDiv);
    });
  }

  updateRecentExpenses() {
    const container = document.getElementById('recent-expenses');
    container.innerHTML = '';

    const recentExpenses = this.expenses.slice(-10).reverse();

    if (recentExpenses.length === 0) {
      container.innerHTML = `
        <div class="text-center py-8">
          <i data-lucide="wallet" class="mx-auto text-white opacity-50 mb-4" style="width: 48px; height: 48px;"></i>
          <p class="text-white opacity-70">Nenhum gasto registrado ainda.</p>
          <button class="btn-secondary mt-4" onclick="app.switchTab('add-expense')">
            <i data-lucide="plus"></i>
            Adicionar primeiro gasto
          </button>
        </div>
      `;
    } else {
      recentExpenses.forEach((expense, index) => {
        const expenseDiv = document.createElement('div');
        expenseDiv.className = 'flex items-center justify-between glass rounded-2xl p-4 mobile-tap';
        expenseDiv.style.animationDelay = `${index * 0.1}s`;
        expenseDiv.innerHTML = `
          <div class="flex-1">
            <h4 class="font-medium text-white">${expense.description}</h4>
            <p class="text-sm text-white opacity-70">${expense.category} • ${this.formatDate(expense.date)}</p>
          </div>
          <div class="flex items-center gap-3">
            <span class="text-lg font-bold text-white">R$ ${expense.amount.toFixed(2)}</span>
            <button class="btn-delete mobile-tap" onclick="app.confirmDeleteExpense(${expense.id})" title="Excluir gasto">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        `;
        container.appendChild(expenseDiv);
      });
    }

    // Reinitialize icons
    setTimeout(() => {
      this.initLucideIcons();
    }, 100);
  }

  confirmDeleteExpense(id) {
    if ('vibrate' in navigator) {
      navigator.vibrate([50, 50, 50]);
    }
    
    const expense = this.expenses.find(e => e.id === id);
    if (!expense) return;
    
    this.showModal(
      '🗑️ Confirmar Exclusão',
      `
        <div class="text-center">
          <div class="mb-4 p-4 glass rounded-xl">
            <h4 class="font-medium text-gray-800">${expense.description}</h4>
            <p class="text-sm text-gray-600">${expense.category}</p>
            <p class="text-lg font-bold text-red-600">R$ ${expense.amount.toFixed(2)}</p>
          </div>
          <p class="text-gray-700">
            Tem certeza que deseja excluir este gasto?<br>
            <strong>Esta ação não pode ser desfeita.</strong>
          </p>
        </div>
      `,
      () => {
        this.deleteExpense(id);
        this.hideModal();
        
        // Update current view
        if (this.activeTab === 'monthly') {
          this.updateMonthlyView();
        }
      }
    );
  }

  updateCharts() {
    const canvas = document.getElementById('expense-chart');
    const ctx = canvas.getContext('2d');
    
    // Make canvas responsive
    const container = canvas.parentElement;
    const containerWidth = container.clientWidth - 40; // Account for padding
    canvas.width = containerWidth;
    canvas.height = Math.min(300, containerWidth * 0.6); // Responsive height

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Calculate category totals
    const categoryTotals = this.expenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {});

    if (Object.keys(categoryTotals).length === 0) {
      ctx.fillStyle = 'white';
      ctx.font = `${Math.min(16, canvas.width / 20)}px Inter`;
      ctx.textAlign = 'center';
      ctx.fillText('📊 Nenhum gasto registrado', canvas.width / 2, canvas.height / 2);
      ctx.fillText('Adicione gastos para ver o gráfico', canvas.width / 2, canvas.height / 2 + 25);
      return;
    }

    // Simple bar chart with mobile optimizations
    const categories = Object.keys(categoryTotals);
    const amounts = Object.values(categoryTotals);
    const maxAmount = Math.max(...amounts);

    const padding = 20;
    const chartWidth = canvas.width - (padding * 2);
    const barWidth = Math.max(30, (chartWidth / categories.length) - 10);
    const maxBarHeight = canvas.height - 80;
    const startX = (canvas.width - (categories.length * (barWidth + 10) - 10)) / 2;

    categories.forEach((category, index) => {
      const amount = categoryTotals[category];
      const barHeight = (amount / maxAmount) * maxBarHeight;
      const x = startX + (index * (barWidth + 10));
      const y = canvas.height - barHeight - 40;

      // Draw bar with rounded corners effect
      const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
      gradient.addColorStop(0, this.getCategoryColor(category));
      gradient.addColorStop(1, this.getCategoryColorDark(category));

      ctx.fillStyle = gradient;
      
      // Rounded rectangle
      this.roundRect(ctx, x, y, barWidth, barHeight, 8);
      ctx.fill();

      // Draw category label (abbreviated for mobile)
      ctx.fillStyle = 'white';
      const fontSize = Math.min(10, barWidth / 6);
      ctx.font = `${fontSize}px Inter`;
      ctx.textAlign = 'center';
      
      const categoryText = window.innerWidth < 768 ? 
        this.abbreviateCategory(category) : 
        category;
      
      ctx.fillText(categoryText, x + barWidth / 2, canvas.height - 25);

      // Draw amount
      ctx.font = `${Math.min(12, barWidth / 5)}px Inter`;
      const amountText = window.innerWidth < 768 ? 
        `R$ ${(amount/1000).toFixed(1)}k` : 
        `R$ ${amount.toFixed(0)}`;
      
      ctx.fillText(amountText, x + barWidth / 2, y - 8);
    });
  }

  // Helper function to draw rounded rectangles
  roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  // Abbreviate category names for mobile
  abbreviateCategory(category) {
    const abbreviations = {
      'Alimentação': 'Comida',
      'Transporte': 'Trans.',
      'Entretenimento': 'Entret.',
      'Educação': 'Educ.',
      'Outros': 'Outros'
    };
    return abbreviations[category] || category.substring(0, 6);
  }

  getCategoryClass(category) {
    const classes = {
      'Alimentação': 'category-alimentacao',
      'Transporte': 'category-transporte',
      'Entretenimento': 'category-entretenimento',
      'Saúde': 'category-saude',
      'Educação': 'category-educacao',
      'Outros': 'category-outros'
    };
    return classes[category] || classes['Outros'];
  }

  getCategoryColor(category) {
    const colors = {
      'Alimentação': '#10b981',
      'Transporte': '#3b82f6',
      'Entretenimento': '#8b5cf6',
      'Saúde': '#ef4444',
      'Educação': '#f59e0b',
      'Outros': '#6b7280'
    };
    return colors[category] || colors['Outros'];
  }

  getCategoryColorDark(category) {
    const colors = {
      'Alimentação': '#059669',
      'Transporte': '#1d4ed8',
      'Entretenimento': '#7c3aed',
      'Saúde': '#dc2626',
      'Educação': '#d97706',
      'Outros': '#4b5563'
    };
    return colors[category] || colors['Outros'];
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
  }

  navigateTabs(direction) {
    const tabs = ['dashboard', 'add-expense', 'monthly', 'charts', 'templates', 'tips'];
    const currentIndex = tabs.indexOf(this.activeTab);
    let newIndex = currentIndex + direction;
    
    if (newIndex < 0) newIndex = tabs.length - 1;
    if (newIndex >= tabs.length) newIndex = 0;
    
    this.switchTab(tabs[newIndex]);
  }

  showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    // Add haptic feedback for mobile
    if ('vibrate' in navigator) {
      navigator.vibrate(50);
    }

    toastMessage.textContent = message;
    
    // Add type-based styling
    if (type === 'success') {
      toast.style.background = 'rgba(16, 185, 129, 0.95)';
      toastMessage.style.color = 'white';
    } else if (type === 'error') {
      toast.style.background = 'rgba(239, 68, 68, 0.95)';
      toastMessage.style.color = 'white';
    } else {
      toast.style.background = 'rgba(255, 255, 255, 0.95)';
      toastMessage.style.color = '#374151';
    }
    
    toast.classList.remove('hidden');
    toast.classList.add('show');

    // Auto hide after 3 seconds
    setTimeout(() => {
      this.hideToast();
    }, 3000);
  }

  hideToast() {
    const toast = document.getElementById('toast');
    toast.classList.remove('show');
    setTimeout(() => {
      toast.classList.add('hidden');
      // Reset styles
      toast.style.background = '';
      document.getElementById('toast-message').style.color = '';
    }, 300);
  }

  // Modal Methods
  showModal(title, content, callback) {
    const overlay = document.getElementById('modal-overlay');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body-content');
    
    titleEl.textContent = title;
    bodyEl.innerHTML = content;
    this.modalCallback = callback;
    
    overlay.classList.remove('hidden');
    setTimeout(() => {
      overlay.classList.add('show');
    }, 10);
  }

  hideModal() {
    const overlay = document.getElementById('modal-overlay');
    overlay.classList.remove('show');
    setTimeout(() => {
      overlay.classList.add('hidden');
      this.modalCallback = null;
    }, 300);
  }

  // Monthly View Methods
  updateMonthlyView() {
    this.updateMonthHeader();
    this.updateMonthlyStats();
    this.updateMonthlyExpenses();
  }

  updateMonthHeader() {
    const monthNames = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    
    const currentMonthEl = document.getElementById('current-month');
    const monthSummaryEl = document.getElementById('month-summary');
    
    const month = monthNames[this.currentMonth.getMonth()];
    const year = this.currentMonth.getFullYear();
    
    currentMonthEl.textContent = `${month} ${year}`;
    
    const monthKey = this.getMonthKey(this.currentMonth);
    const monthlyExpenses = this.getExpensesByMonth(monthKey);
    
    monthSummaryEl.textContent = `${monthlyExpenses.length} gastos registrados`;
  }

  updateMonthlyStats() {
    const monthKey = this.getMonthKey(this.currentMonth);
    const monthlyExpenses = this.getExpensesByMonth(monthKey);
    
    const total = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const count = monthlyExpenses.length;
    const daysInMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() + 1, 0).getDate();
    const average = count > 0 ? total / daysInMonth : 0;
    
    document.getElementById('month-total').textContent = `R$ ${total.toFixed(2)}`;
    document.getElementById('month-count').textContent = count.toString();
    document.getElementById('month-average').textContent = `R$ ${average.toFixed(2)}`;
  }

  updateMonthlyExpenses() {
    const container = document.getElementById('monthly-expenses');
    const monthKey = this.getMonthKey(this.currentMonth);
    const monthlyExpenses = this.getExpensesByMonth(monthKey);
    
    container.innerHTML = '';
    
    if (monthlyExpenses.length === 0) {
      container.innerHTML = `
        <div class="text-center py-8">
          <i data-lucide="calendar-x" class="mx-auto text-white opacity-50 mb-4" style="width: 48px; height: 48px;"></i>
          <p class="text-white opacity-70">Nenhum gasto registrado neste mês.</p>
        </div>
      `;
    } else {
      // Group expenses by day
      const expensesByDay = this.groupExpensesByDay(monthlyExpenses);
      
      Object.entries(expensesByDay)
        .sort(([a], [b]) => new Date(b) - new Date(a))
        .forEach(([date, expenses]) => {
          const dayTotal = expenses.reduce((sum, exp) => sum + exp.amount, 0);
          const dayContainer = document.createElement('div');
          dayContainer.className = 'glass rounded-2xl p-4 mb-3';
          
          dayContainer.innerHTML = `
            <div class="flex items-center justify-between mb-3 pb-2 border-b border-white border-opacity-20">
              <h4 class="font-medium text-white">${this.formatDateHeader(date)}</h4>
              <span class="text-lg font-bold text-white">R$ ${dayTotal.toFixed(2)}</span>
            </div>
            <div class="space-y-2">
              ${expenses.map(expense => `
                <div class="flex items-center justify-between py-2">
                  <div class="flex-1">
                    <span class="text-white">${expense.description}</span>
                    <span class="text-xs text-white opacity-60 ml-2">${expense.category}</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="text-white font-medium">R$ ${expense.amount.toFixed(2)}</span>
                    <button class="btn-delete" onclick="app.confirmDeleteExpense(${expense.id})" style="width: 28px; height: 28px;">
                      <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          `;
          
          container.appendChild(dayContainer);
        });
    }
    
    setTimeout(() => {
      this.initLucideIcons();
    }, 100);
  }

  changeMonth(direction) {
    const newMonth = new Date(this.currentMonth);
    newMonth.setMonth(newMonth.getMonth() + direction);
    this.currentMonth = newMonth;
    this.updateMonthlyView();
  }

  getMonthKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  }

  getExpensesByMonth(monthKey) {
    return this.expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      const expenseMonthKey = this.getMonthKey(expenseDate);
      return expenseMonthKey === monthKey;
    });
  }

  groupExpensesByDay(expenses) {
    return expenses.reduce((groups, expense) => {
      const date = expense.date;
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(expense);
      return groups;
    }, {});
  }

  formatDateHeader(dateStr) {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Hoje';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Ontem';
    } else {
      return date.toLocaleDateString('pt-BR', { 
        day: 'numeric', 
        month: 'long',
        weekday: 'long'
      });
    }
  }

  // Excel Export Method
  exportToExcel() {
    const monthKey = this.getMonthKey(this.currentMonth);
    const monthlyExpenses = this.getExpensesByMonth(monthKey);
    
    if (monthlyExpenses.length === 0) {
      this.showToast('Nenhum gasto para exportar neste mês', 'error');
      return;
    }

    // Prepare data for CSV (Excel compatible)
    const headers = ['Data', 'Descrição', 'Categoria', 'Valor'];
    const rows = monthlyExpenses.map(expense => [
      expense.date,
      expense.description,
      expense.category,
      expense.amount.toFixed(2)
    ]);

    // Create CSV content
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(field => `"${field}"`).join(','))
    ].join('\n');

    // Add BOM for proper UTF-8 encoding in Excel
    const BOM = '\uFEFF';
    const csvWithBOM = BOM + csvContent;

    // Create and download file
    const blob = new Blob([csvWithBOM], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    const monthName = this.currentMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    const filename = `gastos-${monthName.toLowerCase().replace(' ', '-')}.csv`;
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      this.showToast(`📊 Arquivo ${filename} baixado com sucesso!`, 'success');
    } else {
      this.showToast('Seu navegador não suporta download automático', 'error');
    }
  }

  // Add loading state for better UX
  showLoading(element) {
    if (element) {
      element.style.opacity = '0.7';
      element.style.pointerEvents = 'none';
    }
  }

  hideLoading(element) {
    if (element) {
      element.style.opacity = '';
      element.style.pointerEvents = '';
    }
  }
}

// Template functions
function applyTemplate(templateType) {
  let newBudget;
  let message;

  switch (templateType) {
    case 'basic':
      newBudget = prompt('Digite sua renda mensal para aplicar o modelo básico (50/30/20):');
      message = 'Modelo Básico aplicado: 50% necessidades, 30% desejos, 20% poupança';
      break;
    case 'conservative':
      newBudget = prompt('Digite sua renda mensal para aplicar o modelo conservador (40/25/35):');
      message = 'Modelo Conservador aplicado: 40% necessidades, 25% desejos, 35% poupança';
      break;
    case 'flexible':
      newBudget = prompt('Digite sua renda mensal para aplicar o modelo flexível (60/25/15):');
      message = 'Modelo Flexível aplicado: 60% necessidades, 25% desejos, 15% poupança';
      break;
  }

  if (newBudget && !isNaN(newBudget) && parseFloat(newBudget) > 0) {
    app.monthlyBudget = parseFloat(newBudget);
    app.saveBudget();
    app.updateDashboard();
    app.showToast(message, 'success');
  }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.app = new BudgetApp();
});

// Export for global access
window.BudgetApp = BudgetApp;