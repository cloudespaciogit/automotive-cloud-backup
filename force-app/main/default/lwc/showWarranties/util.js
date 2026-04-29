/**
 * Returns installation date error message 
 * @param {*} errorWarrantyTerm 
 * @returns error mesasge
 */
export function installationDateError(errorWarrantyTerm) {
      let message = 'We can’t save your changes because you haven’t specified an installation date but have selected a warranty term ' + errorWarrantyTerm + ' that starts from the product installation date. Select the installation date and try again.';
      return message;
}

/**
 * Returns invalid start date error message
 * @param {*} errorOtherWarrantyTerms 
 * @returns error mesasge
 */
export function invalidStartDate(errorOtherWarrantyTerms) {

      let message = 'We can’t save your changes because the warranties that start from the ' + errorOtherWarrantyTerms + ' isn’t supported. Your Salesforce admin can help with that.';
      return message;
}

/**
 * returns blank start date error message
 * @param {*} errorOtherWarrantyStartDate 
 * @returns error mesasge
 */
export function blankStartDateError(errorOtherWarrantyStartDate) {
      let message = 'We couldn’t save your changes because the following warranties don’t have a start date: ' + errorOtherWarrantyStartDate + ' Enter start dates for the warranties and try again.';
      return message;
}

/**
 * returns invalid date format error  message
 * @param {*} formatErrorOtherWarrantyTerms 
 * @returns error mesasge
 */
export function invalidDateFormatError(formatErrorOtherWarrantyTerms) {

      let message = 'We couldn’t save your changes because the following warranties start date format is invalid: ' + formatErrorOtherWarrantyTerms + ' Enter the warranty start date in YYYY-MM-DD format and try again.';
      return message;
}
/**
 * 
 * @param {*} a 
 * @param {*} b 
 * @param {*} prop 
 * @returns concated string 
 */
export function merge(a, b, prop) {
      let reduced = a.filter(
            (aitem) =>
                  !b.find((bitem) => {
                        delete bitem.originalIndex;
                        return aitem[prop] === bitem[prop];
                  })
      );
      return reduced.concat(b);

}
/**
 * Check format of Warranty Start Date in 'YYYY-MM-DD' format.
 * @param {*} dateStr 
 * @returns true, false
 */
export function dateIsValid(dateStr) {

      if (typeof dateStr === "undefined" || dateStr === null || dateStr === "") { return 'errorformat' }
      const regex = /^\d{4}-\d{2}-\d{2}$/;
      if (dateStr.match(regex) === null) {
            return false;
      }

      const date = new Date(dateStr);
      const timestamp = date.getTime();
      if (typeof timestamp !== 'number' || Number.isNaN(timestamp)) {
            return false;
      }
      return date.toISOString().startsWith(dateStr);

}


const label = {
      STANDARDTYPE: 'Standard',
      STANDARDTABLETITILE: 'Standard Warranties',
      INSTALLDATE: 'Install Date',
      PURCHASEDATE: 'Purchase Date',
      EXTENDEDTABLETITLE: 'Additional Warranties',
      UNIQUERECORDKEY: 'ProductWarrantyTermId',
      ERRORLABEL: 'Error'

};
export { label }