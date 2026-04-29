export function returnScannerError(error){
  let errorMessage =   'There was a problem scanning the barcode ' +
    JSON.stringify(error.code) +
    ' Please try again.';
    return errorMessage;
}

export function returnScannerSuccess(myData){

let successMessage = 'Barcode scanned successfully ' + myData;
return successMessage;

}

const label = {
    SCANBARCODE: 'Scan Barcode',
    PRODUCTDETAILS: 'Asset Details',
    PRODUCTNAME: 'Product Name ',
    PRODUCTDESC: 'Product Description ',
    OR : 'Or',
    SEARCHFORTERM : 'Search for term :',
    SELECTEDPRODUCT :'selectedProduct',
    USER_DISMISSED: 'USER_DISMISSED',
    VALIDPRODUCTCODE : 'We couldn’t find the product because either the product code or the product name is invalid. Enter a valid product code or product name and try again.',
    ERRORLABEL : 'Error'
};


const ToastLabel = {

    SUCCESSVARIANT : 'success',
     ERRORVARIANT : 'error',
     USERCANCELEDERRORMSG : 'User Cancelled',
     SCANSUCCESSTITLE : 'Successful Scan',
     SCANNOTAVAILABLEERRORTITLE :'Barcode Scanner Is Not Available',
     SCANNOTAVAILABLEERRORMSG: 'Try again from the Salesforce app on a mobile device.',
     SCANERROR :'Barcode Scanner Error',
     STICKYMODE : 'sticky'



};
export { ToastLabel }
export {label}