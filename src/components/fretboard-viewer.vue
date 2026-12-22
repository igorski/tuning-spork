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
        class="fretboard-viewer"
        :class="{
            'fretboard-viewer--multiple': isScaleViewer && !expandChords,
            'fretboard-viewer--name-my-chord': isNameMyChord,
        }"
    >
        <div class="fretboard-viewer__header">
            <div class="fretboard-viewer__info">
                <h2 class="fretboard-viewer__info-title">{{ isScaleViewer ? scaleName : "Name my chord!" }}</h2>
                <h3 v-if="isScaleViewer && scaleAltNames" class="fretboard-viewer__info-alt-title">
                    Also known as: <span class="fretboard-viewer__info-alt-names">{{ scaleAltNames }}</span>
                </h3>
            </div>
            <div
                v-if="isScaleViewer"
                class="fretboard-viewer__options"
            >
                <button
                    type="button"
                    class="button button--padded"
                    :class="{
                        'button--active': !expandChords,
                    }"
                    @click="expandChords = false"
                >Scale</button>
                <button
                    type="button"
                    class="button button--padded"
                    :class="{
                        'button--active': expandChords,
                    }"
                    @click="expandChords = true"
                >Chords</button>
            </div>
            <div
                v-if="!expandChords"
                class="fretboard-viewer__options fretboard-viewer__options--padded"
            >
                <div class="fretboard-viewer__options-option">
                    <label>View</label>
                    <model-select
                        :options="availableViewOptions"
                        v-model="selectedViewOption"
                        class="fretboard-viewer__options-select button-styled large"
                    />
                </div>
                <div
                    v-if="!isMobile"
                    class="fretboard-viewer__options-option"
                >
                    <label class="large">Amount of frets</label>
                    <model-select
                        :options="availableFretAmounts"
                        v-model="selectedFretAmount"
                        class="fretboard-viewer__options-select button-styled small-list"
                    />
                </div>
                <div class="fretboard-viewer__options-option">
                    <label>Start fret</label>
                    <model-select
                        :options="availableStartFrets"
                        v-model="selectedStartFret"
                        class="fretboard-viewer__options-select button-styled small-list"
                    />
                </div>
            </div>
        </div>
        <div
            v-if="!expandChords || !isScaleViewer"
            class="fretboard-viewer__fretboard"
        >
            <string-viewer
                v-for="( note, index ) in tuning.strings"
                :key="`string_${index}`"
                :index="index"
                :note="note"
                :fret-amount="fretAmount"
                :start-fret="startFret"
            />
        </div>
        <chord-list
            v-if="isScaleViewer"
            :expanded="expandChords"
        />
    </div>
</template>

<script>
import { mapState, mapGetters, mapMutations } from "vuex";
import { ModelSelect } from "vue-search-select";
import ChordList from "@/components/chord-list.vue";
import { VIEW_OPTIONS } from "@/definitions/types";
import { mapSelectOptions } from "@/utils/select-util";
import StringViewer from "./string-viewer.vue";

export default {
    components: {
        ChordList,
        ModelSelect,
        StringViewer,
    },
    data: () => ({
        expandChords: false, 
    }),
    computed: {
        ...mapState([
            "fretAmount",
            "startFret",
            "tuning",
        ]),
        ...mapGetters([
            "isMobile",
            "isNameMyChord",
            "isScaleViewer",
            "scaleName",
            "scaleAltNames",
            "viewOption",
        ]),
        availableViewOptions() {
            const options = [
                { value: VIEW_OPTIONS.FRETS, text: "Fret numbers" },
                { value: VIEW_OPTIONS.NOTES, text: "Note names" },
            ];
            if ( this.isScaleViewer ) {
                options.push({ value: VIEW_OPTIONS.DEGREES, text: "Scale degrees" });
            }
            return options;
        },
        selectedViewOption: {
            get() {
                return this.viewOption;
            },
            set( value ) {
                this.setViewOption( value );
            }
        },
        availableFretAmounts() {
            return mapSelectOptions([ 5, 7, 13, 24 ]);
        },
        selectedFretAmount: {
            get() {
                return this.fretAmount;
            },
            set( value ) {
                this.setFretAmount( value );
            }
        },
        availableStartFrets() {
            const frets = [];
            for ( let i = 0; i < Math.max( 13, this.fretAmount ); ++i ) {
                frets.push( i );
            }
            return mapSelectOptions( frets );
        },
        selectedStartFret: {
            get() {
                return this.startFret;
            },
            set( value ) {
                this.setStartFret( value );
            }
        },
    },
    watch: {
        isMobile: {
            immediate: true,
            handler( value ) {
                if ( value && this.fretAmount > 5 ) {
                    this.setFretAmount( 5 );
                }
            }
        },
    },
    methods: {
        ...mapMutations([
            "setViewOption",
            "setFretAmount",
            "setStartFret",
        ]),
        setMode( mode ) {
            this.mode = mode;
        },
    }
};
</script>

<style lang="scss" scoped>
@use "@/styles/_mixins";
@use "@/styles/_variables";
@use "@/styles/ui";

.fretboard-viewer {
    border-right: 1px solid variables.$color-5;
    @include mixins.fluidHeight();
    
    &--multiple {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        height: stretch;

        @include mixins.tall() {
            justify-content: start;
        }

        @include mixins.mobile() {
            justify-content: space-around;
        }
    }

    &--name-my-chord {
        flex: unset;
        min-height: unset;
    }

    &__header {
        @include mixins.large() {
            margin-top: variables.$spacing-medium;
        }
    }

    &__info {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 0 0 variables.$spacing-small;

        &-title {
            margin: 0;
            color: variables.$color-2;
        }

        &-alt-title {
            margin: 0;
        }

        &-alt-names {
            font-style: italic;
            color: variables.$color-3;
        }

        @include mixins.mobile() {
            &-title {
                margin-top: variables.$spacing-medium;
            }

            &-alt-title {
                display: none;
            }
        }
    }

    &__options {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: variables.$spacing-medium;
        padding: 0 0 variables.$spacing-medium;
        border-bottom: 1px solid variables.$color-5;

        &--padded {
            margin-top: variables.$spacing-medium;
        }

        &-option {
            display: flex;
            align-items: center;
            width: stretch;
            max-width: 200px;

            label {
                margin-right: variables.$spacing-medium;
            }

            .large {
                max-width: 140px;
            }
        }

        .button {
            border-color: variables.$color-3;
            color: variables.$color-3;

            &:hover {
                border-color: variables.$color-2;
                color: variables.$color-1;
            }
        }

        .button--active {
            cursor: initial;
            border-color: variables.$color-2;
            color: variables.$color-1;
        }

        &-select {
            @include ui.selectField();
        }
    }

    &__fretboard {
        width: 100%;
        padding: variables.$spacing-medium variables.$spacing-small 0 0;
        // background-color: variables.$color-5;
        @include mixins.boxSize();
        @include mixins.noSelect();

        @include mixins.large() {
            padding: variables.$spacing-medium variables.$spacing-medium 0 variables.$spacing-medium;
        }
    }
}
</style>
