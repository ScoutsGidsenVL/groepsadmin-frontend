// De backend antwoordt met een 400 met "boodschap" en "vraag" als de gebruiker
// eerst iets moet bevestigen. Gewone fouten hebben "titel" en "beschrijving".
export default {
  getVraag(error) {
    const data = error && error.response && error.response.data;
    if (
      !data ||
      error.response.status !== 400 ||
      !data.boodschap ||
      !data.vraag
    ) {
      return null;
    }
    return data.boodschap;
  },
};
