// Модель данных: массив транзакций
let transactions = [];

// Загрузка из localStorage
function loadData() {
  const saved = localStorage.getItem('finance_app_data');
  if (saved) {
    transactions = JSON.parse(saved);
  } else {
    // Пример демо-данных (можно удалить)
    transactions = [
      { id: Date.now() + 1, amount: 50000, type: 'income', category: 'Зарплата', date: new Date().toISOString().slice(0,10), comment: '' },
      { id: Date.now() + 2, amount: 3500, type: 'expense', category: 'Продукты', date: new Date().toISOString().slice(0,10), comment: '' },
      { id: Date.now() + 3, amount: 1200, type: 'expense', category: 'Транспорт', date: new Date().toISOString().slice(0,10), comment: 'Такси' }
    ];
  }
}

// Сохранение в localStorage
function saveData() {
  localStorage.setItem('finance_app_data', JSON.stringify(transactions));
}

// Получение баланса и сумм доходов/расходов
function getTotals() {
  let totalIncome = 0, totalExpense = 0;
  transactions.forEach(t => {
    if (t.type === 'income') totalIncome += t.amount;
    else totalExpense += t.amount;
  });
  const balance = totalIncome - totalExpense;
  return { balance, totalIncome, totalExpense };
}

// Обновление интерфейса: баланс, суммы, список транзакций
function updateUI() {
  const { balance, totalIncome, totalExpense } = getTotals();
  document.getElementById('balanceAmount').innerText = balance.toFixed(2) + ' ₽';
  document.getElementById('totalIncome').innerText = totalIncome.toFixed(2) + ' ₽';
  document.getElementById('totalExpense').innerText = totalExpense.toFixed(2) + ' ₽';

  const container = document.getElementById('transactionsList');
  if (transactions.length === 0) {
    container.innerHTML = '<p class="empty-message">Пока нет операций. Добавьте первую!</p>';
    return;
  }

  // Сортируем по дате (новые сверху)
  const sorted = [...transactions].sort((a,b) => new Date(b.date) - new Date(a.date));
  container.innerHTML = '';
  sorted.forEach(t => {
    const item = document.createElement('div');
    item.className = `transaction-item ${t.type === 'income' ? 'transaction-income' : 'transaction-expense'}`;
    item.innerHTML = `
      <div class="transaction-info">
        <div>
          <span class="transaction-category">${escapeHtml(t.category)}</span>
          <span class="transaction-date">${t.date}</span>
        </div>
        ${t.comment ? `<div class="transaction-comment">📝 ${escapeHtml(t.comment)}</div>` : ''}
      </div>
      <div class="transaction-amount ${t.type === 'income' ? 'income-amount' : 'expense-amount'}">
        ${t.type === 'income' ? '+' : '-'} ${t.amount.toFixed(2)} ₽
      </div>
      <button class="delete-btn" data-id="${t.id}">✖️</button>
    `;
    container.appendChild(item);
  });

  // Добавляем обработчики удаления
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(btn.dataset.id);
      deleteTransaction(id);
    });
  });
}

// Экранирование для защиты от XSS
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}

// Добавление новой транзакции
function addTransaction(amount, type, category, date, comment) {
  if (isNaN(amount) || amount <= 0) {
    alert('Введите положительную сумму');
    return false;
  }
  if (!category.trim()) {
    alert('Введите категорию');
    return false;
  }
  if (!date) {
    alert('Выберите дату');
    return false;
  }
  const newTransaction = {
    id: Date.now(),
    amount: parseFloat(amount),
    type: type,
    category: category.trim(),
    date: date,
    comment: comment.trim() || ''
  };
  transactions.push(newTransaction);
  saveData();
  updateUI();
  return true;
}

// Удаление транзакции
function deleteTransaction(id) {
  if (confirm('Удалить операцию?')) {
    transactions = transactions.filter(t => t.id !== id);
    saveData();
    updateUI();
  }
}

// Сброс всех данных
function resetAll() {
  if (confirm('ВНИМАНИЕ: Все данные будут удалены безвозвратно. Продолжить?')) {
    transactions = [];
    saveData();
    updateUI();
  }
}

// Инициализация и обработчики событий
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  updateUI();

  // Заполняем дату сегодняшней, если поле пустое
  const dateInput = document.getElementById('date');
  if (!dateInput.value) {
    const today = new Date().toISOString().slice(0,10);
    dateInput.value = today;
  }

  document.getElementById('addBtn').addEventListener('click', () => {
    const amount = parseFloat(document.getElementById('amount').value);
    const type = document.getElementById('type').value;
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;
    const comment = document.getElementById('comment').value;
    if (addTransaction(amount, type, category, date, comment)) {
      // Очищаем поля, кроме даты (оставляем сегодняшнюю)
      document.getElementById('amount').value = '';
      document.getElementById('category').value = '';
      document.getElementById('comment').value = '';
      document.getElementById('date').value = new Date().toISOString().slice(0,10);
    }
  });

  document.getElementById('resetBtn').addEventListener('click', resetAll);
});