(function () {
  function initializeAuthGuard() {
    var config = window.NAVIGATOR_SUPABASE_CONFIG;
    var groupMode = Boolean(document.getElementById('gdMagicForm'));
    var form = document.getElementById(groupMode ? 'gdMagicForm' : 'sbMagicForm');
    var email = document.getElementById(groupMode ? 'gdEmail' : 'sbEmail');
    var send = document.getElementById(groupMode ? 'gdMagicSend' : 'sbMagicSend');
    var status = document.getElementById(groupMode ? 'gdAuthStatus' : 'sbAuthStatus');
    var signed = document.getElementById(groupMode ? 'gdSignedIn' : 'sbSignedIn');
    var userEmail = document.getElementById(groupMode ? 'gdUserEmail' : 'sbUserEmail');
    var logout = document.getElementById(groupMode ? 'gdLogout' : 'sbLogout');

    if (!form || !email || !send || !status || !signed || !userEmail || !logout) return;

    function message(text) {
      status.textContent = text;
    }

    function showSession(user) {
      if (user) {
        document.documentElement.classList.remove('auth-pending');
        form.hidden = true;
        signed.hidden = false;
        userEmail.textContent = 'Вход выполнен: ' + (user.email || 'пользователь');
        message(groupMode ? '✓ Сессия подтверждена сервером.' : '✓ Сессия Supabase активна.');
      } else {
        document.documentElement.classList.add('auth-pending');
        form.hidden = false;
        signed.hidden = true;
        userEmail.textContent = '';
        message('Вход не выполнен. Можно запросить одноразовую ссылку.');
      }
    }

    if (!config || !config.url || !config.publishableKey || !window.supabase || !window.supabase.createClient) {
      message(groupMode ? 'Конфигурация входа недоступна.' : 'Техническая конфигурация Supabase не загружена. Ничего не сохранено.');
      return;
    }

    var client;
    try {
      client = window.supabase.createClient(config.url, config.publishableKey);
    } catch (error) {
      message('Не удалось создать клиент Supabase: ' + error.message);
      return;
    }

    function verifyUser() {
      return client.auth.getUser().then(function (result) {
        var user = result.data && result.data.user && !result.error ? result.data.user : null;
        showSession(user);
        if (result.error) message('Сессия не подтверждена сервером: ' + result.error.message);
      }).catch(function (error) {
        showSession(null);
        message('Ошибка проверки сессии: ' + error.message);
      });
    }

    verifyUser();
    client.auth.onAuthStateChange(function (event) {
      if (event === 'SIGNED_OUT') showSession(null);
      else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') verifyUser();
    });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) verifyUser(); });
    window.addEventListener('online', verifyUser);

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var value = (email.value || '').trim();
      if (!value) {
        message('Введите e-mail.');
        email.focus();
        return;
      }
      send.disabled = true;
      message('Отправляю ссылку…');
      client.auth.signInWithOtp({ email: value, options: { emailRedirectTo: config.magicLinkRedirectTo } }).then(function (result) {
        if (result.error) throw result.error;
        message('✓ Ссылка отправлена. Откройте письмо на этом устройстве.');
      }).catch(function (error) {
        message('Не удалось отправить ссылку: ' + error.message);
      }).finally(function () {
        send.disabled = false;
      });
    });

    logout.addEventListener('click', function () {
      logout.disabled = true;
      message('Завершаю сессию…');
      client.auth.signOut().then(function (result) {
        if (result.error) throw result.error;
        showSession(null);
        message('Вы вышли из личного кабинета.');
      }).catch(function (error) {
        message('Не удалось завершить сессию: ' + error.message);
      }).finally(function () {
        logout.disabled = false;
      });
    });

    window.navigatorSupabaseTechnicalClient = client;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initializeAuthGuard);
  else initializeAuthGuard();
}());
