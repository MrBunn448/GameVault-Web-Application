describe('GameVault Pages & Navigation E2E Tests', () => {
  beforeEach(() => {
    cy.intercept('GET', '**/api/libraries', {
      statusCode: 200,
      body: [
        {
          id: 1,
          steamAppId: 620,
          title: 'Portal 2',
          status: 'COMPLETED',
          playtimeMinutes: 300,
          headerImageUrl: null,
        },
        {
          id: 2,
          steamAppId: null,
          title: 'Hollow Knight',
          status: 'PLAYING',
          playtimeMinutes: 120,
          headerImageUrl: null,
        },
      ],
    }).as('getLibrary');
  });

  it('navigates between Library, Add Game, and Statistics pages', () => {
    cy.visit('/');
    cy.wait('@getLibrary');

    cy.get('[data-cy="nav-stats"]').click();
    cy.url().should('include', '/stats');
    cy.get('[data-cy="stats-heading"]').should('be.visible');
    cy.get('[data-cy="stats-total-hours"]').should('contain.text', '7.0 hrs');

    cy.get('[data-cy="nav-add"]').click();
    cy.url().should('include', '/add');
    cy.get('[data-cy="add-page-heading"]').should('be.visible');

    cy.get('[data-cy="nav-library"]').click();
    cy.url().should('match', /\/$/);
    cy.get('[data-cy="library-heading"]').should('be.visible');
  });

  it('adds a game via the Add Game page and redirects back to Library', () => {
    cy.intercept('POST', '**/api/libraries', {
      statusCode: 201,
      body: {
        id: 42,
        steamAppId: null,
        title: 'Hades',
        status: 'PLAYING',
        playtimeMinutes: 600,
        headerImageUrl: null,
      },
    }).as('addGameFromPage');

    cy.visit('/add');
    cy.wait('@getLibrary');

    cy.get('[data-cy="game-title-input"]').type('Hades');
    cy.get('[data-cy="game-hours-input"]').type('10');
    cy.get('[data-cy="submit-game-btn"]').click();
    cy.wait('@addGameFromPage');

    cy.url().should('match', /\/$/);
    cy.get('[data-cy="toast-notification"]').should('contain.text', 'Hades');
    cy.get('[data-cy="game-card"]').contains('Hades').should('be.visible');
  });

  it('opens a Game Detail page via card link and supports deleting', () => {
    cy.intercept('GET', '**/api/libraries/1', {
      statusCode: 200,
      body: {
        id: 1,
        steamAppId: 620,
        title: 'Portal 2',
        status: 'COMPLETED',
        playtimeMinutes: 300,
        headerImageUrl: null,
      },
    }).as('getGameDetail');

    cy.intercept('DELETE', '**/api/libraries/1', {
      statusCode: 204,
      body: {},
    }).as('deleteGameDetail');

    cy.visit('/');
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

    cy.get('[data-cy="detail-delete-btn"]').click();
    cy.get('[data-cy="detail-confirm-delete-btn"]').click();
    cy.wait('@deleteGameDetail');

    cy.url().should('match', /\/$/);
    cy.get('[data-cy="game-card"]').contains('Portal 2').should('not.exist');
  });

  it('renders a Not Found page for unknown routes', () => {
    cy.visit('/unknown-route');
    cy.wait('@getLibrary');

    cy.get('[data-cy="not-found-page"]').should('be.visible');
    cy.get('[data-cy="not-found-home-link"]').click();
    cy.url().should('match', /\/$/);
  });
});
