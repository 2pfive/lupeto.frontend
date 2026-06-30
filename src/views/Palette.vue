<script setup lang="ts">
const colors = [
    {
        name: "Bleu nuit principal",
        hex: "#062D35",
        usage: "Navbar, Footer"
    },
    {
        name: "Bleu pétrole",
        hex: "#0B3C46",
        usage: "Cartes"
    },
    {
        name: "Vert émeraude",
        hex: "#0F5B56",
        usage: "Dashboard"
    },
    {
        name: "Vert Accent",
        hex: "#23C48E",
        usage: "Performances"
    },
    {
        name: "Or Principal",
        hex: "#D7A547",
        usage: "Boutons"
    },
    {
        name: "Or Clair",
        hex: "#E6C46A",
        usage: "Hover"
    },
    {
        name: "Fond principal",
        hex: "#F9F6EF",
        usage: "Background"
    },
    {
        name: "Fond secondaire",
        hex: "#EEE8DD",
        usage: "Surface"
    },
    {
        name: "Bordure",
        hex: "#CFC8BD",
        usage: "Borders"
    },
    {
        name: "Texte secondaire",
        hex: "#555A5E",
        usage: "Text"
    },
    {
        name: "Texte principal",
        hex: "#1A1F24",
        usage: "Heading"
    }
]
</script>

<template>
    <main class="min-h-screen bg-[#F9F6EF] p-12">
        <div class="mx-auto max-w-7xl">

            <h1 class="mb-3 text-5xl font-bold text-[#062D35]">
                Palette AMARA
            </h1>

            <p class="mb-10 text-lg text-gray-600">
                Palette de couleurs utilisée pour le design.
            </p>

            <div class="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">

                <div v-for="color in colors" :key="color.hex"
                    class="overflow-hidden rounded-3xl bg-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl">
                    <div class="h-44" :style="{ backgroundColor: color.hex }"></div>

                    <div class="space-y-2 p-6">

                        <h2 class="text-xl font-bold text-[#062D35]">
                            {{ color.name }}
                        </h2>

                        <p class="font-mono text-lg">
                            {{ color.hex }}
                        </p>

                        <span class="inline-block rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-600">
                            {{ color.usage }}
                        </span>

                    </div>
                </div>

            </div>

            <div class="mt-20">

                <h2 class="mb-8 text-3xl font-bold text-[#062D35]">
                    Dégradés
                </h2>

                <div class="grid gap-8 md:grid-cols-3">

                    <div class="rounded-3xl bg-white p-6 shadow-lg">
                        <div class="h-40 rounded-2xl" style="background: linear-gradient(135deg,#F9F6EF,#EFE7D6);">
                        </div>

                        <h3 class="mt-5 text-xl font-bold">
                            Hero
                        </h3>

                        <code class="text-sm">
              #F9F6EF → #EFE7D6
            </code>
                    </div>

                    <div class="rounded-3xl bg-white p-6 shadow-lg">
                        <div class="h-40 rounded-2xl" style="background: linear-gradient(135deg,#D7A547,#E6C46A);">
                        </div>

                        <h3 class="mt-5 text-xl font-bold">
                            Bouton
                        </h3>

                        <code class="text-sm">
              #D7A547 → #E6C46A
            </code>
                    </div>

                    <div class="rounded-3xl bg-white p-6 shadow-lg">
                        <div class="h-40 rounded-2xl" style="background: linear-gradient(135deg,#062D35,#0B3C46);">
                        </div>

                        <h3 class="mt-5 text-xl font-bold">
                            Section sombre
                        </h3>

                        <code class="text-sm">
              #062D35 → #0B3C46
            </code>
                    </div>

                </div>

            </div>

        </div>

    </main>
</template>