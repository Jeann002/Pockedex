$(document).ready(function() {
    // Configuration
    const API_BASE_URL = 'https://pokeapi.co/api/v2';
    const POKEMONS_PER_PAGE = 20;
    let currentPage = 1;
    let searchTimeout;

    // Initialize the application
    init();

    function init() {
        loadPokemonList(currentPage);
        setupEventListeners();
    }

    function setupEventListeners() {
        // Search functionality
        $('#search-btn').on('click', performSearch);
        $('#search-input').on('keyup', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            } else {
                // Debounce search to avoid too many API calls
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(function() {
                    const query = $('#search-input').val().trim();
                    if (query === '') {
                        loadPokemonList(currentPage);
                    }
                }, 500);
            }
        });

        // Clear search when clicking on logo
        $('header h1').on('click', function() {
            $('#search-input').val('');
            $('#pokemon-details').addClass('d-none');
            loadPokemonList(currentPage);
        });
    }

    function showLoading() {
        $('#loading-indicator').removeClass('d-none');
        $('#error-message').addClass('d-none');
    }

    function hideLoading() {
        $('#loading-indicator').addClass('d-none');
    }

    function showError(message) {
        hideLoading();
        $('#error-message').text(message).removeClass('d-none');
        setTimeout(function() {
            $('#error-message').addClass('d-none');
        }, 5000);
    }

    function performSearch() {
        const query = $('#search-input').val().trim().toLowerCase();
        
        if (!query) {
            showError('Please enter a Pokémon name or ID');
            return;
        }

        showLoading();
        
        // Check if query is a number (ID) or name
        const isNumeric = /^\d+$/.test(query);
        const endpoint = isNumeric ? `${API_BASE_URL}/pokemon/${query}` : `${API_BASE_URL}/pokemon/${query}`;
        
        $.ajax({
            url: endpoint,
            method: 'GET',
            success: function(data) {
                displayPokemonDetails(data);
                $('#pokemon-grid').empty(); // Clear the grid when showing details
                $('#pokemon-list-section').hide(); // Hide the list when showing details
            },
            error: function() {
                // If the first attempt fails, try to search as name even if numeric
                $.ajax({
                    url: `${API_BASE_URL}/pokemon/${query}`,
                    method: 'GET',
                    success: function(data) {
                        displayPokemonDetails(data);
                        $('#pokemon-grid').empty();
                        $('#pokemon-list-section').hide();
                    },
                    error: function() {
                        // Try to find by name if ID didn't work
                        searchPokemonByName(query);
                    }
                });
            }
        });
    }

    function searchPokemonByName(name) {
        $.ajax({
            url: `${API_BASE_URL}/pokemon/${name.toLowerCase()}`,
            method: 'GET',
            success: function(data) {
                displayPokemonDetails(data);
                $('#pokemon-grid').empty();
                $('#pokemon-list-section').hide();
            },
            error: function() {
                // If direct name search fails, try to fetch all and filter
                findPokemonByName(name);
            }
        });
    }

    function findPokemonByName(name) {
        // Fetch all pokemon to find by name
        $.ajax({
            url: `${API_BASE_URL}/pokemon?limit=1118`, // Total number of pokemon
            method: 'GET',
            success: function(data) {
                const pokemon = data.results.find(p => p.name.toLowerCase() === name.toLowerCase());
                if (pokemon) {
                    $.ajax({
                        url: pokemon.url,
                        method: 'GET',
                        success: function(pokemonData) {
                            displayPokemonDetails(pokemonData);
                            $('#pokemon-grid').empty();
                            $('#pokemon-list-section').hide();
                        },
                        error: function() {
                            showError('Failed to load Pokémon data');
                        }
                    });
                } else {
                    showError(`Pokémon "${name}" not found`);
                }
            },
            error: function() {
                showError('Error searching for Pokémon');
            }
        });
    }

    function displayPokemonDetails(pokemon) {
        hideLoading();
        
        $('#pokemon-name').text(toTitleCase(pokemon.name));
        $('#pokemon-id').text(`#${pokemon.id.toString().padStart(3, '0')}`);
        $('#pokemon-height').text(`${(pokemon.height / 10).toFixed(1)} m`);
        $('#pokemon-weight').text(`${(pokemon.weight / 10).toFixed(1)} kg`);
        
        // Display sprite
        const sprite = pokemon.sprites.other['official-artwork']?.front_default || 
                      pokemon.sprites.front_default;
        $('#pokemon-sprite').attr('src', sprite).attr('alt', pokemon.name);
        
        // Display types
        let typesHtml = '';
        pokemon.types.forEach(typeInfo => {
            const type = typeInfo.type.name;
            typesHtml += `<span class="type-badge type-${type}">${type}</span> `;
        });
        $('#pokemon-types').html(typesHtml);
        
        // Display abilities
        let abilitiesHtml = '';
        pokemon.abilities.forEach((abilityInfo, index) => {
            if (index > 0) abilitiesHtml += ', ';
            abilitiesHtml += toTitleCase(abilityInfo.ability.name.replace('-', ' '));
        });
        $('#pokemon-abilities').html(abilitiesHtml);
        
        $('#pokemon-details').removeClass('d-none');
        
        // Scroll to details
        $('html, body').animate({
            scrollTop: $('#pokemon-details').offset().top - 20
        }, 500);
    }

    function loadPokemonList(page = 1) {
        showLoading();
        
        const offset = (page - 1) * POKEMONS_PER_PAGE;
        
        $.ajax({
            url: `${API_BASE_URL}/pokemon?offset=${offset}&limit=${POKEMONS_PER_PAGE}`,
            method: 'GET',
            success: function(data) {
                displayPokemonList(data.results, page);
                setupPagination(data.count, page);
                $('#pokemon-list-section').show();
                $('#pokemon-details').addClass('d-none');
            },
            error: function() {
                showError('Error loading Pokémon list');
            }
        });
    }

    function displayPokemonList(pokemonList, currentPage) {
        hideLoading();
        $('#pokemon-grid').empty();
        
        pokemonList.forEach(function(pokemon) {
            const pokemonId = extractIdFromUrl(pokemon.url);
            const pokemonCard = `
                <div class="col">
                    <div class="card pokemon-card h-100" data-pokemon-id="${pokemonId}" data-pokemon-url="${pokemon.url}">
                        <div class="card-body text-center">
                            <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemonId}.png" 
                                 alt="${pokemon.name}" 
                                 class="pokemon-sprite img-fluid"
                                 onerror="this.onerror=null; this.src='https://placehold.co/150x150?text=?';">
                            <h5 class="pokemon-name mt-2">${toTitleCase(pokemon.name)}</h5>
                            <p class="pokemon-id">#${pokemonId.toString().padStart(3, '0')}</p>
                            <div class="pokemon-types">
                                <!-- Types will be loaded via separate API call -->
                            </div>
                        </div>
                    </div>
                </div>
            `;
            $('#pokemon-grid').append(pokemonCard);
        });
        
        // Load types for each Pokemon card
        $('.pokemon-card').each(function() {
            const url = $(this).data('pokemon-url');
            loadPokemonTypes(url, $(this));
        });

        // Add click event to pokemon cards
        $('.pokemon-card').off('click').on('click', function() {
            const url = $(this).data('pokemon-url');
            loadSinglePokemon(url);
        });
    }

    function loadPokemonTypes(url, cardElement) {
        $.ajax({
            url: url,
            method: 'GET',
            success: function(data) {
                let typesHtml = '';
                data.types.forEach(typeInfo => {
                    const type = typeInfo.type.name;
                    typesHtml += `<span class="type-badge type-${type}">${type}</span> `;
                });
                cardElement.find('.pokemon-types').html(typesHtml);
            },
            error: function() {
                // If type loading fails, show a placeholder
                cardElement.find('.pokemon-types').html('<span class="badge bg-secondary">unknown</span>');
            }
        });
    }

    function loadSinglePokemon(url) {
        showLoading();
        
        $.ajax({
            url: url,
            method: 'GET',
            success: function(data) {
                displayPokemonDetails(data);
                $('#pokemon-grid').empty();
                $('#pokemon-list-section').hide();
            },
            error: function() {
                showError('Error loading Pokémon details');
            }
        });
    }

    function setupPagination(totalCount, currentPage) {
        const totalPages = Math.ceil(totalCount / POKEMONS_PER_PAGE);
        
        let paginationHtml = '';
        
        // Previous button
        paginationHtml += `
            <li class="page-item ${currentPage <= 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${currentPage - 1}">Previous</a>
            </li>
        `;
        
        // Page numbers
        const startPage = Math.max(1, currentPage - 2);
        const endPage = Math.min(totalPages, currentPage + 2);
        
        if (startPage > 1) {
            paginationHtml += `<li class="page-item"><a class="page-link" href="#" data-page="1">1</a></li>`;
            if (startPage > 2) {
                paginationHtml += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
            }
        }
        
        for (let i = startPage; i <= endPage; i++) {
            paginationHtml += `
                <li class="page-item ${i === currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" data-page="${i}">${i}</a>
                </li>
            `;
        }
        
        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                paginationHtml += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
            }
            paginationHtml += `<li class="page-item"><a class="page-link" href="#" data-page="${totalPages}">${totalPages}</a></li>`;
        }
        
        // Next button
        paginationHtml += `
            <li class="page-item ${currentPage >= totalPages ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${currentPage + 1}">Next</a>
            </li>
        `;
        
        $('#pagination-controls').html(paginationHtml);
        $('#pagination-controls-bottom').html(paginationHtml);
        
        // Set up pagination event listeners
        $('#pagination-controls .page-link, #pagination-controls-bottom .page-link').off('click').on('click', function(e) {
            e.preventDefault();
            const page = $(this).data('page');
            if (page && !isNaN(page)) {
                if (page >= 1 && page <= totalPages) {
                    currentPage = page;
                    loadPokemonList(currentPage);
                    
                    // Scroll to top
                    $('html, body').animate({ scrollTop: 0 }, 'fast');
                }
            }
        });
    }

    function extractIdFromUrl(url) {
        const parts = url.split('/');
        return parts[parts.length - 2];
    }

    function toTitleCase(str) {
        return str.replace(/\w\S*/g, function(txt) {
            return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
        });
    }

    // Handle browser back button for details view
    window.addEventListener('popstate', function(event) {
        if (window.location.hash === '' || window.location.hash === '#') {
            $('#pokemon-details').addClass('d-none');
            $('#pokemon-list-section').show();
            loadPokemonList(currentPage);
        }
    });
});