// PokedexAPP
class PokemonApp {
    constructor() {
        // Configuration
        this.apiBaseUrl = 'https://pokeapi.co/api/v2/pokemon';
        this.speciesApiUrl = 'https://pokeapi.co/api/v2/pokemon-species';
        this.currentPokemonId = 1;
        this.maxPokemonId = 1025; // Current max in PokeAPI
        
        // DOM Elements
        this.pokemonImage = document.getElementById('pokemonImage');
        this.pokemonName = document.getElementById('pokemonName');
        this.pokemonId = document.getElementById('pokemonId');
        this.pokemonTypes = document.getElementById('pokemonTypes');
        this.pokemonDescription = document.getElementById('pokemonDescription');
        this.pokemonHeight = document.getElementById('pokemonHeight');
        this.pokemonWeight = document.getElementById('pokemonWeight');
        this.pokemonAbilities = document.getElementById('pokemonAbilities');
        
        // Stats elements
        this.pokemonHP = document.getElementById('pokemonHP');
        this.pokemonAttack = document.getElementById('pokemonAttack');
        this.pokemonDefense = document.getElementById('pokemonDefense');
        this.pokemonSpAtk = document.getElementById('pokemonSpAtk');
        this.pokemonSpDef = document.getElementById('pokemonSpDef');
        this.pokemonSpeed = document.getElementById('pokemonSpeed');
        
        // Stats bars
        this.statHP = document.getElementById('statHP');
        this.statAttack = document.getElementById('statAttack');
        this.statDefense = document.getElementById('statDefense');
        this.statSpAtk = document.getElementById('statSpAtk');
        this.statSpDef = document.getElementById('statSpDef');
        this.statSpeed = document.getElementById('statSpeed');
        
        // Buttons and inputs
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.randomBtn = document.getElementById('randomBtn');
        this.searchInput = document.getElementById('searchInput');
        this.loadingIndicator = document.getElementById('loading');
        
        // Initialize
        this.init();
    }
    
    /**
     * Initialize the application
     */
    init() {
        this.attachEventListeners();
        this.loadPokemon(this.currentPokemonId);
    }
    
    /**
     * Attach event listeners to buttons and inputs
     */
    attachEventListeners() {
        this.prevBtn.addEventListener('click', () => this.previousPokemon());
        this.nextBtn.addEventListener('click', () => this.nextPokemon());
        this.randomBtn.addEventListener('click', () => this.randomPokemon());
        this.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchPokemon();
            }
        });
    }
    
    /**
     * Load Pokemon by ID or name
     * @param {number|string} pokemonIdentifier
     */
    async loadPokemon(pokemonIdentifier) {
        try {
            // Show loading state
            this.showLoading(true);
            
            // Validate input
            if (typeof pokemonIdentifier === 'number') {
                if (pokemonIdentifier < 1 || pokemonIdentifier > this.maxPokemonId) {
                    throw new Error(`Pokemon ID debe estar entre 1 y ${this.maxPokemonId}`);
                }
            }
            
            // Fetch Pokemon data
            const response = await fetch(`${this.apiBaseUrl}/${pokemonIdentifier}`);
            
            if (!response.ok) {
                throw new Error('Pokemon no encontrado');
            }
            
            const pokemonData = await response.json();
            
            // Fetch Species data for description
            const speciesResponse = await fetch(`${this.speciesApiUrl}/${pokemonData.id}`);
            const speciesData = speciesResponse.ok ? await speciesResponse.json() : null;
            
            // Update current ID
            this.currentPokemonId = pokemonData.id;
            
            // Update UI
            this.updateUI(pokemonData, speciesData);
            
            // Update button states
            this.updateButtonStates();
            
        } catch (error) {
            this.showError(error.message);
            console.error('Error loading Pokemon:', error);
        } finally {
            this.showLoading(false);
        }
    }
    
    /**
     * Update the UI with Pokemon data
     * @param {Object} pokemonData
     * @param {Object} speciesData
     */
    updateUI(pokemonData, speciesData) {
        // Update ID
        this.pokemonId.textContent = `#${String(pokemonData.id).padStart(3, '0')}`;
        
        // Update Name
        this.pokemonName.textContent = this.capitalize(pokemonData.name);
        
        // Update Image
        const imageUrl = pokemonData.sprites.other['official-artwork'].front_default || 
                        pokemonData.sprites.front_default;
        this.pokemonImage.src = imageUrl;
        this.pokemonImage.alt = pokemonData.name;
        
        // Update Types
        this.updateTypes(pokemonData.types);
        
        // Update Physical Info
        this.updatePhysicalInfo(pokemonData);
        
        // Update Abilities
        this.updateAbilities(pokemonData.abilities);
        
        // Update Stats
        this.updateStats(pokemonData.stats);
        
        // Update Description
        this.updateDescription(speciesData);
        
        // Update page title
        document.title = `${this.capitalize(pokemonData.name)} - Pokédex`;
    }
    
    /**
     * Update Pokemon types display
     * @param {Array} types
     */
    updateTypes(types) {
        this.pokemonTypes.innerHTML = '';
        types.forEach(typeObj => {
            const typeName = typeObj.type.name;
            const typeBadge = document.createElement('span');
            typeBadge.className = 'type-badge';
            typeBadge.textContent = this.capitalize(typeName);
            this.pokemonTypes.appendChild(typeBadge);
        });
    }
    
    /**
     * Update Pokemon physical info (height and weight)
     * @param {Object} pokemonData
     */
    updatePhysicalInfo(pokemonData) {
        // Height in meters
        const heightInMeters = (pokemonData.height / 10).toFixed(1);
        this.pokemonHeight.textContent = `${heightInMeters}m`;
        
        // Weight in kg
        const weightInKg = (pokemonData.weight / 10).toFixed(1);
        this.pokemonWeight.textContent = `${weightInKg}kg`;
    }
    
    /**
     * Update Pokemon abilities display
     * @param {Array} abilities
     */
    updateAbilities(abilities) {
        this.pokemonAbilities.innerHTML = '';
        abilities.forEach(abilityObj => {
            const abilityName = abilityObj.ability.name;
            const isHidden = abilityObj.is_hidden ? ' (Oculta)' : '';
            const abilityBadge = document.createElement('span');
            abilityBadge.className = 'ability-badge';
            abilityBadge.textContent = this.capitalize(abilityName) + isHidden;
            this.pokemonAbilities.appendChild(abilityBadge);
        });
    }
    
    /**
     * Update Pokemon description
     * @param {Object} speciesData
     */
    updateDescription(speciesData) {
        if (!speciesData || !speciesData.flavor_text_entries) {
            this.pokemonDescription.textContent = 'Descripción no disponible...';
            return;
        }
        
        // Get Spanish flavor text or default to English
        const flavorText = speciesData.flavor_text_entries.find(entry => 
            entry.language.name === 'es'
        ) || speciesData.flavor_text_entries.find(entry => 
            entry.language.name === 'en'
        );
        
        if (flavorText) {
            this.pokemonDescription.textContent = flavorText.flavor_text.replace(/\f/g, ' ');
        } else {
            this.pokemonDescription.textContent = 'Descripción no disponible...';
        }
    }
    
    /**
     * Update Pokemon stats display
     * @param {Array} stats
     */
    updateStats(stats) {
        const statMap = {
            'hp': { element: this.pokemonHP, bar: this.statHP },
            'attack': { element: this.pokemonAttack, bar: this.statAttack },
            'defense': { element: this.pokemonDefense, bar: this.statDefense },
            'sp-atk': { element: this.pokemonSpAtk, bar: this.statSpAtk },
            'sp-def': { element: this.pokemonSpDef, bar: this.statSpDef },
            'speed': { element: this.pokemonSpeed, bar: this.statSpeed }
        };
        
        stats.forEach((statObj, index) => {
            const statName = statObj.stat.name;
            const value = statObj.base_stat;
            
            if (statMap[statName]) {
                // Update value
                statMap[statName].element.textContent = value;
                
                // Update bar with animation
                setTimeout(() => {
                    this.animateStatBar(statMap[statName].bar, value);
                }, index * 100);
            }
        });
    }
    
    /**
     * Animate stat bar fill
     * @param {Element} barElement
     * @param {number} value
     */
    animateStatBar(barElement, value) {
        const percentage = (value / 150) * 100; // Max stat value is typically 150
        barElement.style.width = percentage + '%';
    }
    
    /**
     * Navigate to previous Pokemon
     */
    previousPokemon() {
        if (this.currentPokemonId > 1) {
            this.loadPokemon(this.currentPokemonId - 1);
        }
    }
    
    /**
     * Navigate to next Pokemon
     */
    nextPokemon() {
        if (this.currentPokemonId < this.maxPokemonId) {
            this.loadPokemon(this.currentPokemonId + 1);
        }
    }
    
    /**
     * Load a random Pokemon
     */
    randomPokemon() {
        const randomId = Math.floor(Math.random() * this.maxPokemonId) + 1;
        this.loadPokemon(randomId);
    }
    
    /**
     * Search for Pokemon by name or ID
     */
    searchPokemon() {
        const searchValue = this.searchInput.value.trim().toLowerCase();
        
        if (!searchValue) {
            this.showError('Por favor ingresa un nombre o ID de Pokemon');
            return;
        }
        
        this.loadPokemon(searchValue);
        this.searchInput.value = '';
    }
    
    /**
     * Update button states based on current Pokemon
     */
    updateButtonStates() {
        this.prevBtn.disabled = this.currentPokemonId <= 1;
        this.nextBtn.disabled = this.currentPokemonId >= this.maxPokemonId;
    }
    
    /**
     * Show or hide loading indicator
     * @param {boolean} show
     */
    showLoading(show) {
        if (show) {
            this.loadingIndicator.classList.remove('hidden');
        } else {
            this.loadingIndicator.classList.add('hidden');
        }
    }
    
    /**
     * Show error message
     * @param {string} message
     */
    showError(message) {
        alert(`⚠️ Error: ${message}`);
    }
    
    /**
     * Capitalize first letter of string
     * @param {string} str
     * @returns {string}
     */
    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PokemonApp();
});
