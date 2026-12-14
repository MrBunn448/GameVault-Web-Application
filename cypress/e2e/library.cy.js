describe('GameVault Library E2E Tests (Cypress Best Practices - data-cy selectors)', () => {
  beforeEach(() => {
    cy.intercept('GET', '**/api/auth/me', {
      statusCode: 200,
      body: {
        id: 1,
        username: 'gio',
        email: 'gio@example.com',
        role: 'USER',
      },
    }).as('getCurrentUser');

    cy.intercept('GET', '**/api/announcements', {
      statusCode: 200,
      body: [],
    }).as('getAnnouncements');

    // Intercept initial library fetch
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
          steamAppId: 105600,
          title: 'Terraria',
          status: 'PLAYING',
          playtimeMinutes: 120,
          personalRating: null,
          headerImageUrl: null,
        },
        {
          id: 3,
          steamAppId: null,
          title: 'Hollow Knight',
          status: 'BACKLOG',
          playtimeMinutes: 0,
          personalRating: null,
          headerImageUrl: null,
        },
      ],
    }).as('getLibrary');

    cy.visit('/', {
      onBeforeLoad(win) {
        win.localStorage.setItem('gamevault_jwt_token', 'fake-cypress-jwt');
      },
    });
  });

  it('US-10: displays game library list with cards, badges, and stats via data-cy attributes', () => {
    cy.wait('@getCurrentUser');
    cy.wait('@getLibrary');

    // Check heading and app title using resilient data-cy attributes
    cy.get('[data-cy="app-title"]').should('be.visible').and('contain.text', 'GameVault');
    cy.get('[data-cy="library-heading"]').should('be.visible');

    // Verify all 3 game cards rendered
    cy.get('[data-cy="game-card"]').should('have.length', 3);
    cy.get('[data-cy="game-card"]').contains('Portal 2').should('be.visible');
    cy.get('[data-cy="game-card"]').contains('Terraria').should('be.visible');
    cy.get('[data-cy="game-card"]').contains('Hollow Knight').should('be.visible');

    // Verify rating badge and footer summary count
    cy.get('[data-cy="card-rating-badge"]').should('contain.text', '9/10');
    cy.get('[data-cy="footer-count"]').should('be.visible').and('contain.text', '3 games');
  });

  it('displays empty state when library has no games', () => {
    cy.intercept('GET', '**/api/libraries', {
      statusCode: 200,
      body: [],
    }).as('getEmptyLibrary');

    cy.visit('/', {
      onBeforeLoad(win) {
        win.localStorage.setItem('gamevault_jwt_token', 'fake-cypress-jwt');
      },
    });
    cy.wait('@getCurrentUser');
    cy.wait('@getEmptyLibrary');

    cy.get('[data-cy="empty-state"]').should('be.visible');
    cy.get('[data-cy="empty-state-title"]').should('be.visible');
    cy.get('[data-cy="empty-add-game-btn"]').should('be.visible');
  });

  it('US-09: opens modal and manually adds a game to the library using data-cy selectors', () => {
    cy.intercept('POST', '**/api/libraries', {
      statusCode: 201,
      body: {
        id: 99,
        steamAppId: null,
        title: 'Elden Ring',
        status: 'PLAYING',
        playtimeMinutes: 3600,
        personalRating: null,
        headerImageUrl: null,
      },
    }).as('addGame');

    cy.wait('@getCurrentUser');
    cy.wait('@getLibrary');

    cy.get('[data-cy="add-game-btn"]').click();
    cy.get('[data-cy="add-game-modal"]').should('be.visible');
    cy.get('[data-cy="modal-heading"]').should('be.visible');

    cy.get('[data-cy="game-title-input"]').type('Elden Ring');
    cy.get('[data-cy="game-hours-input"]').type('60');

    cy.get('[data-cy="submit-game-btn"]').click();
    cy.wait('@addGame');

    cy.get('[data-cy="toast-notification"]').should('be.visible').and('contain.text', 'Elden Ring');
    cy.get('[data-cy="game-card"]').contains('Elden Ring').should('be.visible');
  });

  it('US-13: updates game status in place directly from a library card', () => {
    cy.intercept('PATCH', '**/api/libraries/2', {
      statusCode: 200,
      body: {
        id: 2,
        steamAppId: 105600,
        title: 'Terraria',
        status: 'COMPLETED',
        playtimeMinutes: 120,
        personalRating: null,
        headerImageUrl: null,
      },
    }).as('patchCardStatus');

    cy.wait('@getCurrentUser');
    cy.wait('@getLibrary');

    cy.get('[data-cy="game-card"]').filter(':contains("Terraria")').within(() => {
      cy.get('[data-cy="card-status-select"]').select('COMPLETED');
    });

    cy.wait('@patchCardStatus');
    cy.get('[data-cy="game-card"]')
      .filter(':contains("Terraria")')
      .find('[data-cy="game-status-badge"]')
      .should('contain.text', 'Completed');
  });

  it('filters games by status and searches by title', () => {
    cy.wait('@getCurrentUser');
    cy.wait('@getLibrary');

    cy.get('[data-cy="filter-playing"]').click();
    cy.get('[data-cy="game-card"]').should('have.length', 1);
    cy.get('[data-cy="game-card"]').contains('Terraria').should('be.visible');

    cy.get('[data-cy="filter-all"]').click();
    cy.get('[data-cy="game-card"]').should('have.length', 3);

    cy.get('[data-cy="search-input"]').type('Portal');
    cy.get('[data-cy="game-card"]').should('have.length', 1);
    cy.get('[data-cy="game-card"]').contains('Portal 2').should('be.visible');
  });

  it('US-11: deletes a game from library with confirmation', () => {
    cy.intercept('DELETE', '**/api/libraries/1', {
      statusCode: 204,
      body: {},
    }).as('deleteGame');

    cy.wait('@getCurrentUser');
    cy.wait('@getLibrary');

    cy.get('[data-cy="game-card"]').filter(':contains("Portal 2")').within(() => {
      cy.get('[data-cy="delete-game-btn"]').click();
      cy.get('[data-cy="confirm-delete-btn"]').click();
    });

    cy.wait('@deleteGame');

    cy.get('[data-cy="toast-notification"]').should('be.visible').and('contain.text', 'removed');
    cy.get('[data-cy="game-card"]').contains('Portal 2').should('not.exist');
  });
});
