// import { sanitizeHtml } from "@utils/index";
import Icon from "@utils/Icon";
import Picture from "@utils/Picture";
import React, { useEffect, useState } from "react";

interface WordleGameOverModalProps {
    data: {
        message: string
    }
}

const WordleGameOverModal: React.FC<WordleGameOverModalProps> = ({data}) => {
    // const { i18n, lang } = window.altitude;
    // const prod = product.get();
    // const selectedVariant = prod.sku? data.product.variants.find(
    //     (variant) => variant.sku === prod.sku
    // ) : data.product.defaultVariant
    
    // const showRrp = Number(selectedVariant.price.rrp?.amount) - Number(selectedVariant.price.price.amount) > 0;

    const [onlyStocked, setOnlyStocked] = useState<boolean>(false)
    const [stores, setStores] = useState([]);
    const [searched, setSearched] = useState<boolean>(false)
    const [loading, setLoading] = useState<boolean>(false)
    // const stockedStores = onlyStocked ? stores?.filter((store) => store.isAvailable) : stores

    // const searchNearbyStores = async (input: string) => {
    //     if (!window.google || !window.google.maps) return
    //     setSearched(false)
    //     setLoading(true)

    //     const options = {
    //         address: input,
    //         componentRestrictions: {
    //             country: "uk",
    //         },
    //         region: "uk"
    //     }
    //     sessionStorage?.setItem('searchedLocation', input)

    //     const geocoder = new window.google.maps.Geocoder();
    //     geocoder.geocode(options, async (results, status) =>{
    //         if (status === 'OK' && results?.[0]?.geometry?.location) {
    //             const location = results[0].geometry.location;
    //             try {
    //                 const response = await clientFetch('NearbyStoreStock', {
    //                     sku: selectedVariant.sku,
    //                     longitude: location.lng(),
    //                     latitude: location.lat(),
    //                     limit: STORELIMIT
    //                 })

    //                 const storeList: NearbyStoreStock[] = response.data?.nearbyStoreStock?.nearbyStoreStock
    //                 setStores(storeList?.sort((storeA, storeB) =>
    //                     storeA.storeInfo.relativeDistance - storeB.storeInfo.relativeDistance
    //                 ))
    //                 setSearched(true)
    //                 setLoading(false)
    //                 window.Tracker.handlers.checkInStore("store_results_view")
    //             } catch (e) {
    //                 console.error('Error fetching nearby store stock:', e)
    //             }
    //         }
    //     })
    // }

    // useEffect(()=> window.Tracker.handlers.checkOnlyStocked(), [onlyStocked])

    // useEffect(() => {
    //     const storedLocation = sessionStorage?.getItem('searchedLocation')
    //     if (storedLocation) searchNearbyStores(storedLocation)
    // },[selectedVariant])

    return (
        <div
            id="storestock-modal-content"
            className="mx-4 md:mx-6 flex flex-col gap-6 md:w-100 min-h-100"
            role="dialog"
            aria-modal={true}
            aria-label="arialabel" //{`${i18n(() => lang.product.storestock.modaltitle)} modal`}
        >
            <h2 className="text-md font-bold uppercase sticky top-0 pt-4 bg-white z-1">
                title
                {/* {i18n(() => lang.product.storestock.modaltitle)} */}
            </h2>
            <a className="flex gap-4 md:pr-20" href="/">
                <Picture
                    src="https://d12bc909.thgaltitude.com/images?url=https://static.thcdn.com/productimg/original/17419388-9625302903896444.jpg&format=webp&auto=avif&height=200&fit=cover"
                    height={200}
                    imgClasses="aspect-square object-center product-item-image"
                    alt={'Product image'}
                    loading="eager"
                    fetchpriority="high"
                    fit="cover"
                />
                <div className="flex flex-col gap-1">
                    <h2 className="text-md">title</h2>
                    {/* {selectedVariant.choices.map((choice) => (
                        <span key={choice.key} className='text-neutral-600 text-body'>
                            {choice.optionKey}: {choice.title}
                        </span>
                    ))} */}
                    <div className="mt-2 font-bold">
                        pricing
                    </div>
                </div>
            </a>
            <div className="w-full border-t border-neutral-300" />
            searchbar
            list of stores
            {/* <StoreStockSearch handleSearch={searchNearbyStores} /> */}
            {searched && (!stores || stores.length < 1) && 
                <div className='bg-neutral-200 p-4 text-body'>unavailable</div>
            }
            {loading ? (
                <div className='flex flex-col gap-4 my-5'>
                    <div className='skeleton w-full h-30'/>
                    <div className='skeleton w-full h-30'/>
                    <div className='skeleton w-full h-30'/>
                    <div className='skeleton w-full h-30'/>
                </div>
            ): (stores && stores.length > 0 && (
                <React.Fragment>
                    <div className='bg-neutral-200 p-4 text-body'>disclaimer</div>
                    <button
                        className='w-fit my-[-15px] relative p-2 box-border flex items-center gap-3 hover:bg-neutral-100 active:bg-neutral-300 border-white border-2 focus:border-black cursor-pointer'
                        onClick={()=>{setOnlyStocked(previous => !previous)}}
                    >
                        <input
                            type="checkbox"
                            className="appearance-none border-2 border-neutral-500 h-6 w-6 checked:bg-neutral-800 checked:border-neutral-800 cursor-pointer"
                            checked={onlyStocked}
                            aria-hidden="true"
                            tabIndex={-1}
                            readOnly={true}
                        />
                        <Icon icon="tick" stroke="white" className={`absolute ${!onlyStocked && 'hidden'}`}/>
                        {/* {i18n(() => lang.product.storestock.onlyshowavailable)} */}
                    </button>
                    <ul className="flex flex-col gap-4 pb-8">
                        list of stores
                        {/* {stockedStores.map((store) =>
                            <StoreStockResult key={store.storeInfo.id} store={store}/>
                        )} */}
                    </ul>
                </React.Fragment>
            ))}
        </div>
    );
};




export default WordleGameOverModal