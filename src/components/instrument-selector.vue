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
        class="instrument-selector"
    >
        <button
            type="button"
            class="instrument-selector__close-button"
            @click="setConfigurationOpened( false )"
        >&#x2715;</button>
        <h2 class="instrument-selector__title">{{ instrumentName }}</h2>
        <div class="instrument-selector__option">
            <label>Instrument</label>
            <model-select
                :options="availableInstruments"
                v-model="selectedInstrumentType"
                class="instrument-selector__select medium-list"
            />
        </div>
        <div v-if="availableStringAmountsForCurrentInstrument.length > 1" class="instrument-selector__option">
            <label># of strings</label>
            <model-select
                :options="availableStringAmounts"
                v-model="selectedStringAmount"
                class="instrument-selector__select small-list"
            />
        </div>
        <div v-if="availableTunings.length > 1" class="instrument-selector__option">
            <label>Tuning</label>
            <model-select
                :options="availableTunings"
                v-model="selectedTuning"
                class="instrument-selector__select large-list"
            />
        </div>
        <button
            v-tooltip="'Instrument tuner'"
            type="button"
            class="instrument-selector__tuner-button"
            @click="openTuner()"
            data-page-tuner
        >
            <img src="@/assets/icons/tuning-fork.svg" />
        </button>
    </div>
</template>

<script>
import { mapState, mapGetters, mapMutations } from "vuex";
import { ModelSelect } from "vue-search-select";
import { INSTRUMENT_TYPES } from "@/definitions/types";
import { initAudioContext } from "@/utils/audio-util";
import { mapSelectOptions } from "@/utils/select-util";

export default {
    emits: [ "open-tuner" ],
    components: {
        ModelSelect,
    },
    computed: {
        ...mapState([
            "instrumentType",
            "tuning",
        ]),
        ...mapGetters([
            "availableStringAmountsForCurrentInstrument",
            "availableTuningsForCurrentStringAmount",
        ]),
        instrumentName() {
            return `${this.selectedStringAmount} string ${this.selectedInstrumentType} in ${this.selectedTuning} tuning`;
        },
        availableInstruments() {
            return mapSelectOptions([ INSTRUMENT_TYPES.GUITAR, INSTRUMENT_TYPES.BASS, INSTRUMENT_TYPES.UKELELE, INSTRUMENT_TYPES.MANDOLIN ]);
        },
        availableStringAmounts() {
            return mapSelectOptions( this.availableStringAmountsForCurrentInstrument );
        },
        availableTunings() {
            return mapSelectOptions( this.availableTuningsForCurrentStringAmount.map( t => t.name ));
        },
        selectedInstrumentType: {
            get() {
                return this.instrumentType;
            },
            set( value ) {
                this.setInstrumentType( value );
            }
        },
        selectedStringAmount: {
            get() {
                return this.tuning.strings.length;
            },
            set( value ) {
                this.setStandardTuningForStringAmount( value );
            }
        },
        selectedTuning: {
            get() {
                return this.tuning.name;
            },
            set( value ) {
                this.setTuning( this.availableTuningsForCurrentStringAmount.find(({ name }) => name === value ));
            }
        },
    },
    methods: {
        ...mapMutations([
            "setConfigurationOpened",
            "setInstrumentType",
            "setStandardTuningForStringAmount",
            "setTuning",
        ]),
        openTuner() {
            initAudioContext();
            this.$emit( "open-tuner" );
        },
    },
};
</script>

<style lang="scss" scoped>
@use "@/styles/_mixins";
@use "@/styles/_variables";
@use "@/styles/ui";

.instrument-selector {
    position: relative;
    padding: variables.$spacing-large;
    border-bottom: 1px solid variables.$color-5;
    background-color: variables.$color-2;
    color: variables.$color-5;
    @include mixins.boxSize();
    @include mixins.noSelect();

    @include mixins.large() {
        margin: 0 0 variables.$spacing-medium 0;
    }

    @include mixins.tight() {
        padding: variables.$spacing-medium variables.$spacing-large;
        
        &__title {
            display: none;
        }
    }

    &__close-button {
        @include mixins.closeButton();
        z-index: 1;
        top: #{variables.$spacing-medium + variables.$spacing-small};
        color: #000;

        @include mixins.large() {
            display: none;
        }
    }

    &__title {
        margin-top: 0;
    }

    &__option {
        @include ui.formField();

        @include mixins.mobile() {
            justify-content: space-between;
            padding: 0;
        }
    }

    &__select {
        @include ui.selectField();
        margin-right: variables.$spacing-medium;
    }

    &__tuner-button {
        cursor: pointer;
        border-radius: 50%;
        padding: 0 2px;
        background: none;
        border: 3px solid variables.$color-1;
        vertical-align: bottom;

        @include mixins.large() {
            position: absolute;
            right: #{variables.$spacing-large - variables.$spacing-small};
        }

        &:hover {
            background-color: variables.$color-1;
            img {
                filter: brightness(0) invert(1);
            }
        }

        img {
            width: 30px;
            height: 30px;
        }
    }
}
</style>
