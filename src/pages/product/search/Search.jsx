/* eslint-disable */
import Layout from '@/components/commons/layout/Layout';
import TitleRouter from '@/components/product/titleRouter/TitleRouter';
import SearchContainer from '@/components/search/searchContainer/SearchContainer';
import React, { useEffect } from 'react';
import { useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { searchByKeyword } from "@/store/searchSlice";
import { useTranslation } from "react-i18next";

const Search = () => {
  const { t } = useTranslation("product");
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const image = useSelector((state) => state.search.inputImage);
  const keyword = searchParams.get("searchKeyword");

  useEffect(() => {
    if (keyword) {
      dispatch(searchByKeyword(keyword));
    }
  }, [keyword, dispatch]);

  const getTitle = () => {
    if (keyword) return t("search.titleKeyword", { keyword: decodeURIComponent(keyword) });
    if (image) return t("search.similarProducts");
    return t("common:action.search");
  };

  return (
    <div>
      <Layout>
        <TitleRouter title={getTitle()} />
        <SearchContainer 
          searchKeyword={keyword}
          inputImage={image}
        />
      </Layout>
    </div>
  );
}

export default Search;