describe('GameVault Pages, Auth, Admin & Navigation E2E Tests', () => {
  const seedAuth = (role = 'USER') => {
    cy.intercept('GET', '**/api/auth/me', {
      statusCode: 200,
      body: {
        id: 1,
        username: role === 'ADMIN' ? 'admin' : 'gio',
        email: role === 'ADMIN' ? 'admin@gamevault.local' : 'gio@example.com',
        role,
      },
    }).as('getCurrentUser');

    cy.intercept('GET', '**/api/announcements', {
      statusCode: 200,
      body: [
        {
          id: 1,
          authorId: 1,
          authorUsername: 'admin',
          title: 'Welcome',
          message: 'Sprint 3 features are live!',
        },
      ],
    }).as('getAnnouncements');

    cy.intercept('GET', '**/api/libraries', {
      statusCode: 200,
      body: [
        {
          id: 1,
          steamAppId: 620,
          title: 'Portal 2',
          status: 'COMPLETED',
          playtimeMinutes: 300,
          personalRating: 9,
          headerImageUrl: null,
        },
        {
          id: 2,
          steamAppId: null,
          title: 'Hollow Knight',
          status: 'PLAYING',
          playtimeMinutes: 120,
          personalRating: null,
          headerImageUrl: null,
        },
      ],
    }).as('getLibrary');
  };

  it('redirects unauthenticated visitors to login and allows signing in', () => {
    cy.intercept('POST', '**/api/auth/login', {
      statusCode: 200,
      body: {
        token: 'fresh-jwt',
        user: { id: 1, username: 'gio', email: 'gio@example.com', role: 'USER' },
      },
    }).as('loginRequest');

    cy.intercept('GET', '**/api/auth/me', {
      statusCode: 200,
      body: { id: 1, username: 'gio', email: 'gio@example.com', role: 'USER' },
    }).as('getMeAfterLogin');

    cy.intercept('GET', '**/api/announcements', { statusCode: 200, body: [] });
    cy.intercept('GET', '**/api/libraries', { statusCode: 200, body: [] }).as('getLibAfterLogin');

    cy.visit('/');
    cy.url().should('include', '/login');
    cy.get('[data-cy="login-heading"]').should('be.visible');

    cy.get('[data-cy="login-username-input"]').type('gio');
    cy.get('[data-cy="login-password-input"]').type('Password123!');
    cy.get('[data-cy="login-submit-btn"]').click();

    cy.wait('@loginRequest');
    cy.url().should('match', /\/$/);
    cy.get('[data-cy="nav-username"]').should('contain.text', 'gio');
  });

  it('navigates between Library, Add Game, and expanded Statistics pages', () => {
    seedAuth('USER');
    cy.visit('/', {
      onBeforeLoad(win) {
        win.localStorage.setItem('gamevault_jwt_token', 'fake-cypress-jwt');
      },
    });
    cy.wait('@getCurrentUser');
    cy.wait('@getLibrary');

    cy.get('[data-cy="latest-announcement-title"]').should('contain.text', 'Welcome');

    cy.get('[data-cy="nav-stats"]').click();
    cy.url().should('include', '/stats');
    cy.get('[data-cy="stats-heading"]').should('be.visible');
    cy.get('[data-cy="stats-total-hours"]').should('contain.text', '7.0 hrs');
    cy.get('[data-cy="stats-avg-rating"]').should('contain.text', '9.0/10');
    cy.get('[data-cy="stats-completion-rate"]').should('contain.text', '50%');

    cy.get('[data-cy="nav-add"]').click();
    cy.url().should('include', '/add');
    cy.get('[data-cy="add-page-heading"]').should('be.visible');

    cy.get('[data-cy="nav-library"]').click();
    cy.url().should('match', /\/$/);
    cy.get('[data-cy="library-heading"]').should('be.visible');
  });

  it('opens Game Detail page, updates rating & status (US-13/US-15), and supports deleting', () => {
    seedAuth('USER');

    cy.intercept('GET', '**/api/libraries/1', {
      statusCode: 200,
      body: {
        id: 1,
        steamAppId: 620,
        title: 'Portal 2',
        status: 'COMPLETED',
        playtimeMinutes: 300,
        personalRating: 9,
        headerImageUrl: null,
      },
    }).as('getGameDetail');

    cy.intercept('PATCH', '**/api/libraries/1', {
      statusCode: 200,
      body: {
        id: 1,
        steamAppId: 620,
        title: 'Portal 2',
        status: 'COMPLETED',
        playtimeMinutes: 300,
        personalRating: 10,
        headerImageUrl: null,
      },
    }).as('patchRating');

    cy.intercept('DELETE', '**/api/libraries/1', {
      statusCode: 204,
      body: {},
    }).as('deleteGameDetail');

    cy.visit('/', {
      onBeforeLoad(win) {
        win.localStorage.setItem('gamevault_jwt_token', 'fake-cypress-jwt');
      },
    });
    cy.wait('@getCurrentUser');
    cy.wait('@getLibrary');

    cy.get('[data-cy="game-card"]')
      .filter(':contains("Portal 2")')
      .find('[data-cy="game-detail-link"]')
      .click();

    cy.url().should('include', '/games/1');
    cy.wait('@getGameDetail');

    cy.get('[data-cy="detail-title"]').should('contain.text', 'Portal 2');
    cy.get('[data-cy="detail-status"]').should('contain.text', 'Completed');
    cy.get('[data-cy="detail-playtime"]').should('contain.text', '5.0 hrs');

    cy.get('[data-cy="detail-rating-btn-10"]').click();
    cy.wait('@patchRating');

    cy.get('[data-cy="detail-delete-btn"]').click();
    cy.get('[data-cy="detail-confirm-delete-btn"]').click();
    cy.wait('@deleteGameDetail');

    cy.url().should('match', /\/$/);
    cy.get('[data-cy="game-card"]').contains('Portal 2').should('not.exist');
  });

  it('allows ADMIN users to access /admin, manage roles, and publish announcements', () => {
    seedAuth('ADMIN');

    cy.intercept('GET', '**/api/admin/stats', {
      statusCode: 200,
      body: {
        totalUsers: 2,
        totalAdmins: 1,
        totalGames: 10,
        totalAnnouncements: 1,
        totalPlaytimeMinutes: 600,
      },
    }).as('getAdminStats');

    cy.intercept('GET', '**/api/admin/users', {
      statusCode: 200,
      body: [
        { id: 1, username: 'admin', email: 'admin@gamevault.local', role: 'ADMIN' },
        { id: 2, username: 'player2', email: 'p2@example.com', role: 'USER' },
      ],
    }).as('getAdminUsers');

    cy.intercept('PATCH', '**/api/admin/users/2/role', {
      statusCode: 200,
      body: { id: 2, username: 'player2', email: 'p2@example.com', role: 'ADMIN' },
    }).as('updateRole');

    cy.intercept('POST', '**/api/admin/announcements', {
      statusCode: 201,
      body: {
        id: 2,
        authorId: 1,
        authorUsername: 'admin',
        title: 'Patch Notes',
        message: 'Live WebSockets active!',
      },
    }).as('publishAnnouncement');

    cy.visit('/', {
      onBeforeLoad(win) {
        win.localStorage.setItem('gamevault_jwt_token', 'fake-admin-jwt');
      },
    });
    cy.wait('@getCurrentUser');
    cy.wait('@getLibrary');

    cy.get('[data-cy="nav-admin"]').click();
    cy.url().should('include', '/admin');
    cy.wait('@getAdminStats');
    cy.wait('@getAdminUsers');

    cy.get('[data-cy="admin-stat-users"]').should('contain.text', '2');
    cy.get('[data-cy="admin-role-select-2"]').select('ADMIN');
    cy.wait('@updateRole');

    cy.get('[data-cy="announcement-title-input"]').type('Patch Notes');
    cy.get('[data-cy="announcement-message-input"]').type('Live WebSockets active!');
    cy.get('[data-cy="announcement-submit-btn"]').click();
    cy.wait('@publishAnnouncement');
    cy.get('[data-cy="toast-notification"]').should('contain.text', 'broadcast');
  });

  it('renders a Not Found page for unknown routes', () => {
    seedAuth('USER');
    cy.visit('/unknown-route', {
      onBeforeLoad(win) {
        win.localStorage.setItem('gamevault_jwt_token', 'fake-cypress-jwt');
      },
    });

    cy.get('[data-cy="not-found-page"]').should('be.visible');
    cy.get('[data-cy="not-found-home-link"]').click();
    cy.url().should('match', /\/$/);
  });
});
