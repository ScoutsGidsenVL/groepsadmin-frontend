import { reactive } from "@vue/reactivity";
import useEmitter from "@/services/utils/useEmitter";
import { onUpdated } from "@vue/runtime-core";

export default {
  dynamischVeldSpace(props) {
    const emitter = useEmitter();

    const state = reactive({
      schema: props.veld,
      waarde: props.modelValue,
      keuzes: [],
    });

    const isChecked = (id) => {
      return state.waarde[id] === "true";
    };

    const changeValue = (veld, waarde) => {
      emitter.emit("changeGeg", {
        veld: veld,
        waarde: waarde,
        groep: props.groepIndex,
      });
    };

    const vulOpties = (options) => {
      let keuzes = [];
      options.forEach(function (optie) {
        keuzes.push({ label: optie, value: optie });
      });
      return keuzes;
    };

    // Een tekstveld en een vinkje eindigen met een omschrijving met mb-4, een
    // lijst en een tekstvak niet. Een tussentitel na een lijst of tekstvak
    // krijgt daarom meer ruimte, zodat elke sectie even ver van de vorige
    // staat. Boven de eerste tussentitel komt geen extra ruimte.
    const ruimteBovenGroep = (index) => {
      if (index === 0) {
        return "";
      }
      const vorigType = state.schema[index - 1].type;
      return ["tekst", "vinkje"].includes(vorigType) ? "mt-3" : "mt-5";
    };

    onUpdated(() => {
      state.waarde = props.modelValue;
    });

    return {
      state,
      isChecked,
      changeValue,
      vulOpties,
      ruimteBovenGroep,
    };
  },
};
