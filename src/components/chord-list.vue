/**
 * The MIT License (MIT)
 *
 * Copyright (c) 2019-2026 Igor Zinken - https://www.igorski.nl
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of
 * this software and associated documentation files (the "Software"), to deal in
 * the Software without restriction, including without limitation the rights to
 * use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
 * the Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
 * FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
 * IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
 * CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
<template>
    <div
        class="chord-list"
        :class="{
            'chord-list--expanded': expanded,
        }"
    >
        <p
            v-if="expanded"
            class="chord-list__explanation"
        >
            These chords fit the chosen scale. You can use the above scale to improvise freely
            over a chord progression made of below chords.
            Click/tap the chord to view recommended fingerings for your instrument and its tuning.
        </p>
        <h3
            v-else
            class="chord-list__title"
        >Chords</h3>
        <div
            class="chord-list__wrapper"
            :class="{
                'chord-list__wrapper--expanded': expanded,
            }"
        >
            <chord-settings
                v-if="expanded"
                class="chord-list__settings"
            />
            <div
                class="chord-list__entries"
                :class="{
                    'chord-list__entries--expanded': expanded,
                }"
            >
                <chord-shape
                    v-for="chord in filteredChords"
                    :key="chord.name"
                    :name="chord.name"
                    :first-string="chord.shapes[ 0 ].firstString"
                    :first-fret="chord.shapes[ 0 ].firstFret"
                    :fretted-notes="chord.shapes[ 0 ].frettedNotes"
                    class="chord-list__entry"
                    @click="handleShapeClick( chord )"
                />
            </div>
        </div>
    </div>
</template>

<script>
import { mapState, mapGetters, mapMutations } from "vuex";
import { isPowerChord } from "@/utils/chord-util";
import ChordSettings from "./chord-settings.vue";
import ChordShape from "./chord-shape.vue";

import "semantic-ui-css/components/checkbox.min.css";

export default {
    components: {
        ChordSettings,
        ChordShape,
    },
    props: {
        expanded: {
            type: Boolean,
            default: false,
        },
    },
    computed: {
        ...mapState([
            "settings",
            "selectedChord",
            "tuning",
        ]),
        ...mapGetters([
            "availableScaleChords",
        ]),
        filteredChords() {
            const tuning = [ ...this.tuning.strings ].reverse();

            return this.availableScaleChords.filter( chord => {
                if ( this.settings.chordOptions.power && isPowerChord( chord )) {
                    return chord;
                }
                if ( this.settings.chordOptions.basic && chord.notes.length === 3 ) {
                    return chord;
                }
                if ( this.settings.chordOptions.extended && chord.notes.length > 3 ) {
                    return chord;
                }
                return null;
            })
            .filter( chord => chord.notes.length <= tuning.length && chord.shapes.length > 0 )
        },
    },
    methods: {
        ...mapMutations([
            "setSelectedChord",
        ]),
        async handleShapeClick( chord = null ) {
            if ( chord && this.selectedChord?.name === chord.name ) {
                this.setSelectedChord( null );
                return;
            }
            if ( this.selectedChord ) {
                // unset current chord to prevent pooling of chord data
                this.setSelectedChord( null );
                await this.$nextTick();
            }
            this.setSelectedChord( chord );
        },
    }
};
</script>

<style lang="scss" scoped>
@use "@/styles/_mixins";
@use "@/styles/_variables";

.chord-list {
    &--expanded {
        @include mixins.fluidHeight();

        @include mixins.large() {
            width: calc( 100vw - variables.$scale-selector-width );
        }
        @include mixins.ideal() {
            width: auto;
        }
    }

    &__explanation {
        width: 100%;
        padding: 0 variables.$spacing-medium;
        border-bottom: 1px solid variables.$color-5;
        padding-bottom: variables.$spacing-medium;
        margin-bottom: 0;
    }

    &__title {
        color: variables.$color-2;
        margin-left: variables.$spacing-medium;

        @include mixins.ideal() {
            text-align: center;
        }
    }

    &__wrapper {
        &--expanded {
            display: flex;
            @include mixins.fluidHeight();

            .chord-list__entries {
                height: fit-content;
                overflow-x: hidden;
                overflow-y: auto;
                padding: variables.$spacing-medium 0 variables.$spacing-small;

                @include mixins.mobile() {
                    justify-content: center;
                }
            }

            @include mixins.large() {
                flex-direction: row;
            }
        }
    }

    &__settings {
        max-height: stretch;
        padding: variables.$spacing-medium variables.$spacing-medium 0;
    }

    &__entries {
        @include mixins.styledScrollbars();

        & {
            overflow-x: auto;
            overflow-y: hidden;
            display: flex;
            gap: variables.$spacing-medium;
            padding: 0 0 variables.$spacing-medium;
            margin: 0 variables.$spacing-medium;
        }

        &--expanded {
            flex-wrap: wrap;
            max-height: stretch;
        }

        @include mixins.tall() {
            justify-content: center;
            flex-wrap: wrap;
            overflow-x: hidden;
            overflow-y: auto;
        }
    }

    &__entry {
        cursor: pointer;
        max-height: variables.$chord-shape-height;
        border-radius: variables.$spacing-medium;
        overflow: hidden;
        padding: 0;
    }
}
</style>
