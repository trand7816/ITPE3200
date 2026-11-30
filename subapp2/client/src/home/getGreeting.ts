// Greeting based on the time of day (same rule as GetGreeting in HomeController in Subapp 1)
export function getGreeting(hour: number) {
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
}