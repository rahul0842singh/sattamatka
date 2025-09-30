'use client';

import React from 'react';

export default function AboutUsPage() {
  return (
    <>
      {/* PAGE BODY (centered column) */}
      <div className="mx-auto max-w-[980px] px-4">
        {/* Ads Place 2 */}
        <div className="my-3 flex h-[90px] items-center justify-center rounded-md bg-[#52565e] text-white">
          Ads Place 2
        </div>

        {/* Heading */}
        <div className="content">
          <div className="title-wrap">
            <h1 className="page-title text-center text-[28px] font-extrabold sm:text-[32px]">
              About Us
            </h1>
          </div>

          {/* Ads Place 3 (big box) */}
          <div className="my-3 flex h-[300px] items-center justify-center rounded-md bg-[#52565e] text-white">
            Ads Place 3
          </div>

          {/* CONTENT TEXT (kept left-aligned for readability) */}
          <div className="prose prose-neutral max-w-none dark:prose-invert">
            <p>
              Company and its affiliates own and operate several online auto classified and automotive
              information portals including without limitation www.cartrustindia.com and mobile
              applications thereof (collectively referred to as &quot;Portals&quot;). Company is inter
              alia also engaged in providing technology enabled digital marketing, engaged in providing
              lead generation, digital marketing, business auxiliary services utilizing proprietary
              standards and specifications, sales and business techniques such as vehicle inspections and
              certifications, vehicle warranty, vehicle finance and other such services as may be
            </p>

            <p>
              Includes, information, technology, data and know-how, strategy, marketing mechanism,
              algorithm, marketing and advertising tools and material, pricing information, algorithm,
              technology, business practice, trade secrets which is confidential and proprietary to either
              Party or its affiliate/group company and/or to certain third parties with which either Party
              or its affiliates has relationships, and disclosed to or obtained by the other Party or its
              affiliates and/or such third parties, whether (without limitation) in graphic, written,
              audio, electronic or machine readable form on any media or verbally and whether or not the
              information is expressly stated to be confidential or marked as such and includes, but is not
              limited to information of value or significance
            </p>
          </div>
        </div>
      </div>

      {/* Ads Place 5 (also centered) */}
      <div className="mx-auto max-w-[980px] px-4">
        <div className="my-3 flex h-[90px] items-center justify-center rounded-md bg-[#52565e] text-white">
          Ads Place 5
        </div>
      </div>

      {/* Minor global tweaks */}
      <style jsx global>{`
        body {
          background: #ededed;
        }
        .title-wrap {
          margin: 12px 0 18px;
        }
        @media (max-width: 640px) {
          .content p {
            font-size: 14px !important;
          }
        }
      `}</style>
    </>
  );
}
