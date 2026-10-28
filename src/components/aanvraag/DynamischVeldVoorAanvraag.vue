<template>
  <div>
    <div v-for="(veld, index) in schema" :key="index">
      <BaseInput
        v-if="veld.type === 'tekst' && veld.kanLidWijzigen"
        v-model="waarde[veld.id]"
        :label="veld.label"
        :beschrijving="veld.beschrijving"
        @changeValue="changeValue(veld.id, waarde[veld.id])"
        class="text-align-left"
        error-message="Gelieve dit veld in te vullen"
      >
      </BaseInput>
      <BaseCheckbox
        v-if="veld.type === 'vinkje' && veld.kanLidWijzigen"
        v-model="waarde[veld.id]"
        :disabled="!veld.kanLidWijzigen && !veld.kanGebruikerWijzigen"
        :label="veld.label"
        :beschrijving="veld.beschrijving"
        @changeValue="changeValue(veld.id, waarde[veld.id])"
        class="text-align-left"
      >
      </BaseCheckbox>
      <BaseDropdown
        v-if="veld.type === 'lijst' && veld.kanLidWijzigen"
        v-model="waarde[veld.id]"
        :disabled="!veld.kanLidWijzigen && !veld.kanGebruikerWijzigen"
        :label="veld.label"
        :beschrijving="veld.beschrijving"
        @changeValue="changeValue(veld.id, waarde[veld.id])"
        :options="vulOpties(veld.keuzes)"
        class="text-align-left"
      >
      </BaseDropdown>
      <div v-if="veld.type === 'groep'" class="veld-groep-lijn mb-1">
        <span class="veld-groep-lijn-kort"></span>
        <label class="text-align-left">{{ veld.label }}</label>
        <span class="veld-groep-lijn-rest"></span>
      </div>
      <BaseTextArea
        v-if="veld.type === 'tekst_meerdere_lijnen' && veld.kanLidWijzigen"
        v-model="waarde[veld.id]"
        :beschrijving="veld.beschrijving"
        :disabled="!veld.kanLidWijzigen && !veld.kanGebruikerWijzigen"
        :label="veld.label"
        @changeValue="changeValue(veld.id, waarde[veld.id])"
        class="text-align-left"
      >
      </BaseTextArea>
    </div>
  </div>
</template>

<script>
import { reactive, toRefs } from "@vue/reactivity";
import BaseInput from "@/components/input/BaseInput";
import BaseCheckbox from "@/components/input/BaseCheckbox";
import BaseDropdown from "@/components/input/BaseDropdown";
import BaseTextArea from "@/components/input/BaseTextArea";

export default {
  name: "DynamischVeld",
  components: {
    BaseTextArea,
    BaseInput,
    BaseCheckbox,
    BaseDropdown,
  },
  props: {
    modelValue: {
      type: [String, Number, Boolean],
    },
    veld: {
      type: Object,
    },
    groepIndex: {
      type: String,
    },
    errors: {
      type: Object,
    },
  },
  methods: {
    vulOpties(options) {
      let keuzes = [];
      options.forEach(function (optie) {
        keuzes.push({ label: optie, value: optie });
      });
      return keuzes;
    },
    changeValue(veld, waarde) {
      this.$emit("changeValue", veld, waarde);
    },
  },

  setup(props) {
    const state = reactive({
      schema: [props.veld],
      waarde: [props.modelValue],
    });

    return {
      ...toRefs(state),
    };
  },
};
</script>

<style scoped></style>
