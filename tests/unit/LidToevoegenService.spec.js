import { flushPromises, mount } from "@vue/test-utils";
import RestService from "@/services/api/RestService";
import LidToevoegenService from "@/services/lid/LidToevoegenService";

const mockConfirm = { require: jest.fn(), close: jest.fn() };
const mockToast = { add: jest.fn() };
const mockRouter = { push: jest.fn() };

jest.mock("@/services/api/RestService", () => ({
  __esModule: true,
  default: { saveNieuwLid: jest.fn(), getLid: jest.fn() },
}));
jest.mock("@/services/rechten/rechtenService", () => ({
  __esModule: true,
  default: {},
}));
jest.mock("@/services/utils/useEmitter", () => ({
  __esModule: true,
  default: () => ({ on: jest.fn() }),
}));
jest.mock("primevue/useconfirm", () => ({ useConfirm: () => mockConfirm }));
jest.mock("primevue/usetoast", () => ({ useToast: () => mockToast }));
jest.mock("vuex", () => ({
  useStore: () => ({ getters: {}, commit: jest.fn() }),
}));
jest.mock("vue-router", () => ({
  onBeforeRouteLeave: jest.fn(),
  useRoute: () => ({ params: {} }),
  useRouter: () => mockRouter,
}));

const VRAAG = {
  response: {
    status: 400,
    data: { boodschap: "Zit dit lid in het eerste leerjaar?", vraag: "Zeker?" },
  },
};

describe("nieuw lid opslaan (T6495)", () => {
  let ruimte;

  beforeEach(() => {
    jest.clearAllMocks();
    RestService.getLid.mockReturnValue(new Promise(() => {}));
    mount({
      template: "<div/>",
      setup() {
        ruimte = LidToevoegenService.lidToevoegenSpace();
        return {};
      },
    });
    ruimte.state.lid.functies = [{ functie: "KAP" }];
    ruimte.state.lid.vgagegevens.geboortedatum = new Date(2021, 5, 15);
  });

  it("vraagt bevestiging en bewaart pas na ja", async () => {
    RestService.saveNieuwLid
      .mockRejectedValueOnce(VRAAG)
      .mockResolvedValueOnce({ status: 201, data: { id: "lid-1" } });

    ruimte.opslaan();
    await flushPromises();

    expect(RestService.saveNieuwLid.mock.calls[0][1]).toBe(false);
    expect(mockConfirm.require.mock.calls[0][0].message).toBe(
      VRAAG.response.data.boodschap
    );
    expect(mockToast.add).not.toHaveBeenCalled();
    expect(ruimte.state.loadingLid).toBe(false);

    mockConfirm.require.mock.calls[0][0].accept();
    await flushPromises();

    expect(RestService.saveNieuwLid).toHaveBeenCalledTimes(2);
    expect(RestService.saveNieuwLid.mock.calls[1][1]).toBe(true);
    expect(mockRouter.push).toHaveBeenCalledWith({
      name: "Lid",
      params: { id: "lid-1" },
    });
  });

  it("bewaart niets na nee en herstelt de geboortedatum", async () => {
    RestService.saveNieuwLid.mockRejectedValueOnce(VRAAG);

    ruimte.opslaan();
    await flushPromises();
    mockConfirm.require.mock.calls[0][0].reject();

    expect(RestService.saveNieuwLid).toHaveBeenCalledTimes(1);
    expect(ruimte.state.lid.vgagegevens.geboortedatum).toEqual(
      new Date(2021, 5, 15)
    );
  });

  it("toont een gewone fout zonder bevestigingsvraag", async () => {
    RestService.saveNieuwLid.mockRejectedValueOnce({
      response: { status: 400, data: { titel: "Fout", beschrijving: "x" } },
    });

    ruimte.opslaan();
    await flushPromises();

    expect(mockConfirm.require).not.toHaveBeenCalled();
    expect(mockToast.add).toHaveBeenCalledTimes(1);
  });
});
