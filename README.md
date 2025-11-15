# Pokédex Application

A responsive Pokémon encyclopedia built with Bootstrap 5 and jQuery that consumes the PokeAPI to display information about all Pokémon.

## Features

- Search for Pokémon by name or ID
- View detailed information about each Pokémon
- Browse Pokémon in a responsive grid layout
- Pagination for easy navigation through the Pokémon list
- Loading states and error handling
- Responsive design that works on all devices

## Technologies Used

- HTML5
- CSS3
- JavaScript/jQuery
- Bootstrap 5
- PokeAPI (https://pokeapi.co/)

## Files Structure

```
Pockedex/
│
├── index.html          # Main HTML file
├── css/
│   └── style.css       # Custom CSS styles
├── js/
│   └── main.js         # jQuery/JavaScript functionality
└── README.md           # This file
```

## How to Use

1. Open `index.html` in your web browser
2. Use the search bar to search for a specific Pokémon by name or ID
3. Browse the Pokémon list using the pagination controls
4. Click on any Pokémon card to view detailed information

## API Endpoints Used

- `https://pokeapi.co/api/v2/pokemon?offset={offset}&limit={limit}` - Get list of Pokémon
- `https://pokeapi.co/api/v2/pokemon/{id}` - Get details of a specific Pokémon

## Responsive Design

The application uses Bootstrap's grid system to create a responsive layout that adapts to different screen sizes:
- 1 column on mobile
- 2 columns on tablets
- 3 columns on desktops

## Pokemon Types Styling

Each Pokémon type has its own color scheme based on the official Pokémon type colors:
- Normal: #A8A878
- Fire: #F08030
- Water: #6890F0
- Electric: #F8D030
- Grass: #78C850
- Ice: #98D8D8
- Fighting: #C03028
- Poison: #A040A0
- Ground: #E0C068
- Flying: #A890F0
- Psychic: #F85888
- Bug: #A8B820
- Rock: #B8A038
- Ghost: #705898
- Dragon: #7038F8
- Dark: #705848
- Steel: #B8B8D0
- Fairy: #EE99AC

## Known Limitations

- The application relies on external APIs, so an internet connection is required
- High usage might be limited by PokeAPI's rate limits

## Future Enhancements

- Add favorite Pokémon functionality
- Implement advanced filtering options
- Add comparison feature for Pokémon
- Include evolution chain information
- Add game sprites and other images